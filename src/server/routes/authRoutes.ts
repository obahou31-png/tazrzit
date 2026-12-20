import { and, desc, eq, gt, isNull, ne } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import { db } from '../../db/index.ts';
import { ensureDatabaseSeeded } from '../../db/seed.ts';
import {
  addresses,
  admins,
  notifications,
  products,
  userSessions,
  users,
  wishlists,
} from '../../db/schema.ts';
import {
  mapAddressRow,
  mapUserRow,
} from '../mappers.ts';
import {
  type AuthRequest,
  attachAuthOptional,
  createNotification,
  requireAuth,
  syncAdminMembership,
} from '../middleware.ts';
import {
  clearSessionCookie,
  createRateLimiter,
  generateOpaqueToken,
  getClientIp,
  hashPassword,
  hashToken,
  isAdminEmailAllowed,
  isValidEmail,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '../security.ts';

export const authRouter = Router();

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  keyPrefix: 'auth',
});

const recoveryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 8,
  keyPrefix: 'recovery',
});

async function createServerSession(params: {
  userId: number;
  uid: string;
  isAdminSession: boolean;
  rememberMe: boolean;
  req: Request;
  res: Response;
}): Promise<{ token: string; expiresAt: Date }> {
  const sessionId = `sess_${generateOpaqueToken(12)}`;
  const maxAgeMs = params.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + maxAgeMs);
  const token = signSessionToken({
    sid: sessionId,
    uid: params.uid,
    adm: params.isAdminSession,
    exp: expiresAt.getTime(),
  });

  await db.insert(userSessions).values({
    sessionId,
    userId: params.userId,
    tokenHash: hashToken(token),
    isAdminSession: params.isAdminSession,
    rememberMe: params.rememberMe,
    ipAddress: getClientIp(params.req),
    userAgent: (params.req.headers['user-agent'] || '').slice(0, 240),
    expiresAt,
  });

  if (params.rememberMe) {
    setSessionCookie(params.req, params.res, token, maxAgeMs);
  }
  return { token, expiresAt };
}

// POST /api/auth/signup
authRouter.post('/auth/signup', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const passwordConfirmation =
      typeof body.passwordConfirmation === 'string' ? body.passwordConfirmation : '';
    const preferredLocale =
      body.preferredLocale === 'fr' || body.preferredLocale === 'ar' || body.preferredLocale === 'zgh'
        ? body.preferredLocale
        : 'en';
    const rememberMe = Boolean(body.rememberMe);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== passwordConfirmation) {
      res.status(400).json({ error: 'Password and confirmation do not match.' });
      return;
    }

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const verificationToken = generateOpaqueToken(24);
    const verificationTokenHash = hashToken(verificationToken);
    const uid = `usr_${generateOpaqueToken(12)}`;

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName,
        phone,
        passwordHash,
        role: 'customer',
        status: 'active',
        emailVerified: false,
        emailVerificationTokenHash: verificationTokenHash,
        emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        preferredLocale,
        newsletterOptIn: true,
        lastLoginAt: new Date(),
      })
      .returning();

    const userRow = inserted[0];
    const { token } = await createServerSession({
      userId: userRow.id,
      uid: userRow.uid,
      isAdminSession: false,
      rememberMe,
      req,
      res,
    });

    await createNotification({
      userId: userRow.id,
      audience: 'customer',
      type: 'welcome',
      title: 'Welcome to TAZRZIT',
      message: 'Please verify your email address to unlock atelier checkout and collector reviews.',
    });

    res.status(201).json({
      token,
      user: mapUserRow(userRow),
      isAdmin: false,
      verificationRequired: true,
    });
  } catch (err) {
    console.error('Signup failed:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// POST /api/auth/login
authRouter.post('/auth/login', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rememberMe = Boolean(body.rememberMe);

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (found.length === 0) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const userRow = found[0];
    if (userRow.status === 'suspended') {
      res.status(403).json({ error: 'This account has been suspended. Please contact concierge.' });
      return;
    }

    const valid = await verifyPassword(password, userRow.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    let isAdmin = false;
    if (userRow.emailVerified && (userRow.role === 'admin' || isAdminEmailAllowed(userRow.email))) {
      isAdmin = await syncAdminMembership(userRow.id, userRow.email);
    }

    const updated = await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, userRow.id))
      .returning();

    const freshUser = updated[0] || userRow;
    const { token } = await createServerSession({
      userId: freshUser.id,
      uid: freshUser.uid,
      isAdminSession: isAdmin,
      rememberMe,
      req,
      res,
    });

    res.json({
      token,
      user: mapUserRow(freshUser),
      isAdmin,
    });
  } catch (err) {
    console.error('Login failed:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// POST /api/auth/session/firebase
authRouter.post('/auth/session/firebase', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const rows = await db.select().from(users).where(eq(users.id, authUser.dbId)).limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({
      user: mapUserRow(rows[0]),
      isAdmin: authUser.isAdmin,
    });
  } catch (err) {
    console.error('Firebase session sync failed:', err);
    res.status(500).json({ error: 'Failed to synchronize authenticated user.' });
  }
});

// POST /api/auth/logout
authRouter.post('/auth/logout', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    if (req.authUser?.sessionId) {
      await db
        .update(userSessions)
        .set({ revokedAt: new Date() })
        .where(eq(userSessions.sessionId, req.authUser.sessionId));
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  }
});

// GET /api/auth/me
authRouter.get('/auth/me', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.authUser) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const rows = await db.select().from(users).where(eq(users.id, req.authUser.dbId)).limit(1);
    if (rows.length === 0) {
      res.status(401).json({ error: 'Session user no longer exists.' });
      return;
    }
    const userRow = rows[0];
    // Refresh short-lived Bearer token in memory if user was restored via HttpOnly Remember-Me cookie
    let refreshedToken: string | undefined;
    if (req.authViaCookieOnly && req.authUser.authSource === 'session') {
      refreshedToken = signSessionToken({
        sid: req.authUser.sessionId || `sess_${generateOpaqueToken(8)}`,
        uid: userRow.uid,
        adm: req.authUser.isAdmin,
        exp: Date.now() + 24 * 60 * 60 * 1000,
      });
    }

    res.json({
      user: mapUserRow(userRow),
      isAdmin: req.authUser.isAdmin,
      token: refreshedToken,
    });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ error: 'Failed to load authenticated profile.' });
  }
});

// POST /api/auth/verify-email
authRouter.post('/auth/verify-email', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (!rawToken || rawToken.length < 16) {
      res.status(400).json({ error: 'Invalid verification token.' });
      return;
    }

    const tokenHash = hashToken(rawToken);
    const matches = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.emailVerificationTokenHash, tokenHash),
          gt(users.emailVerificationExpiresAt, new Date())
        )
      )
      .limit(1);

    if (matches.length === 0) {
      res.status(400).json({ error: 'Verification link is invalid or expired.' });
      return;
    }

    const userRow = matches[0];
    const isAdmin = isAdminEmailAllowed(userRow.email);
    const updated = await db
      .update(users)
      .set({
        emailVerified: true,
        emailVerificationTokenHash: null,
        emailVerificationExpiresAt: null,
        role: isAdmin ? 'admin' : userRow.role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id))
      .returning();

    if (isAdmin) {
      await syncAdminMembership(userRow.id, userRow.email);
    }

    res.json({ ok: true, user: mapUserRow(updated[0]) });
  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).json({ error: 'Unable to verify email right now.' });
  }
});

// POST /api/auth/resend-verification
authRouter.post('/auth/resend-verification', recoveryRateLimiter, requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const verificationToken = generateOpaqueToken(24);
    await db
      .update(users)
      .set({
        emailVerificationTokenHash: hashToken(verificationToken),
        emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.authUser!.dbId));

    res.json({
      ok: true,
      message: 'Verification instructions prepared. For Google or Firebase accounts, confirm via your inbox link.',
    });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ error: 'Unable to dispatch verification request.' });
  }
});

// POST /api/auth/forgot-password (anti-enumeration uniform response)
authRouter.post('/auth/forgot-password', recoveryRateLimiter, async (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 160) : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }

    const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (found.length > 0) {
      const resetToken = generateOpaqueToken(24);
      await db
        .update(users)
        .set({
          passwordResetTokenHash: hashToken(resetToken),
          passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
          updatedAt: new Date(),
        })
        .where(eq(users.id, found[0].id));
    }

    res.json({
      ok: true,
      message: 'If an account matches that email address, password recovery instructions have been issued.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Unable to process password recovery.' });
  }
});

// POST /api/auth/reset-password
authRouter.post('/auth/reset-password', recoveryRateLimiter, async (req: Request, res: Response) => {
  try {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const confirmPassword =
      typeof req.body?.passwordConfirmation === 'string' ? req.body.passwordConfirmation : '';

    if (!rawToken || rawToken.length < 16) {
      res.status(400).json({ error: 'Invalid or missing password reset token.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      res.status(400).json({ error: 'Password confirmation does not match.' });
      return;
    }

    const tokenHash = hashToken(rawToken);
    const found = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.passwordResetTokenHash, tokenHash),
          gt(users.passwordResetExpiresAt, new Date())
        )
      )
      .limit(1);

    if (found.length === 0) {
      res.status(400).json({ error: 'Password reset link is invalid or expired.' });
      return;
    }

    const passwordHash = await hashPassword(newPassword);
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          passwordHash,
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
          updatedAt: new Date(),
        })
        .where(eq(users.id, found[0].id));

      // Revoke all active sessions on password reset
      await tx
        .update(userSessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(userSessions.userId, found[0].id), isNull(userSessions.revokedAt)));
    });

    res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Unable to reset password.' });
  }
});

// GET /api/users/me
authRouter.get('/users/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(users).where(eq(users.id, req.authUser!.dbId)).limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({ user: mapUserRow(rows[0]) });
  } catch (err) {
    console.error('Fetch profile failed:', err);
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// PATCH /api/users/me
authRouter.patch('/users/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body ?? {};
    const fullName =
      typeof body.fullName === 'string'
        ? body.fullName.trim().slice(0, 120)
        : req.authUser!.fullName;
    const phone =
      typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : req.authUser!.phone;
    const preferredLocale =
      body.preferredLocale === 'fr' ||
      body.preferredLocale === 'ar' ||
      body.preferredLocale === 'zgh' ||
      body.preferredLocale === 'en'
        ? body.preferredLocale
        : req.authUser!.preferredLocale;
    const newsletterOptIn =
      typeof body.newsletterOptIn === 'boolean'
        ? body.newsletterOptIn
        : req.authUser!.newsletterOptIn;

    const updated = await db
      .update(users)
      .set({
        fullName,
        phone,
        preferredLocale,
        newsletterOptIn,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.authUser!.dbId))
      .returning();

    res.json({ user: mapUserRow(updated[0]) });
  } catch (err) {
    console.error('Profile update failed:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// POST /api/users/me/change-password
authRouter.post('/users/me/change-password', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const passwordConfirmation =
      typeof req.body?.passwordConfirmation === 'string' ? req.body.passwordConfirmation : newPassword;

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== passwordConfirmation) {
      res.status(400).json({ error: 'Password confirmation does not match.' });
      return;
    }

    const found = await db.select().from(users).where(eq(users.id, req.authUser!.dbId)).limit(1);
    if (found.length === 0) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    if (found[0].passwordHash) {
      const ok = await verifyPassword(currentPassword, found[0].passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }
    }

    const nextHash = await hashPassword(newPassword);
    await db
      .update(users)
      .set({ passwordHash: nextHash, updatedAt: new Date() })
      .where(eq(users.id, found[0].id));

    res.json({ ok: true });
  } catch (err) {
    console.error('Change password failed:', err);
    res.status(500).json({ error: 'Unable to update password.' });
  }
});

// Addresses CRUD
authRouter.get('/users/me/addresses', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, req.authUser!.dbId))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));

    res.json({
      addresses: rows.map((r) => mapAddressRow(r, req.authUser!.uid)),
    });
  } catch (err) {
    console.error('Fetch addresses failed:', err);
    res.status(500).json({ error: 'Failed to load saved addresses.' });
  }
});

authRouter.post('/users/me/addresses', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body ?? {};
    const label = typeof body.label === 'string' ? body.label.trim().slice(0, 60) : 'Home';
    const recipientName =
      typeof body.recipientName === 'string' ? body.recipientName.trim().slice(0, 120) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 80) : '';
    const addressLine =
      typeof body.addressLine === 'string' ? body.addressLine.trim().slice(0, 240) : '';
    const postalCode =
      typeof body.postalCode === 'string' ? body.postalCode.trim().slice(0, 20) : '';
    const isDefault = Boolean(body.isDefault);

    if (recipientName.length < 2 || phone.length < 5 || city.length < 2 || addressLine.length < 4) {
      res.status(400).json({ error: 'Please complete all required address fields.' });
      return;
    }

    const externalId =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim().replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80)
        : `addr_${Date.now()}_${generateOpaqueToken(3)}`;

    const created = await db.transaction(async (tx) => {
      if (isDefault) {
        await tx
          .update(addresses)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(eq(addresses.userId, req.authUser!.dbId));
      }

      const [row] = await tx
        .insert(addresses)
        .values({
          externalId,
          userId: req.authUser!.dbId,
          label: label || 'Home',
          recipientName,
          phone,
          city,
          addressLine,
          postalCode,
          isDefault,
        })
        .onConflictDoUpdate({
          target: addresses.externalId,
          set: {
            label: label || 'Home',
            recipientName,
            phone,
            city,
            addressLine,
            postalCode,
            isDefault,
            updatedAt: new Date(),
          },
        })
        .returning();
      return row;
    });

    res.status(201).json({ address: mapAddressRow(created, req.authUser!.uid) });
  } catch (err) {
    console.error('Save address failed:', err);
    res.status(500).json({ error: 'Unable to save address.' });
  }
});

authRouter.delete('/users/me/addresses/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rawId = String(req.params.id || '').trim();
    const deleted = await db
      .delete(addresses)
      .where(and(eq(addresses.externalId, rawId), eq(addresses.userId, req.authUser!.dbId)))
      .returning({ id: addresses.id });

    if (deleted.length === 0) {
      res.status(404).json({ error: 'Address not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete address failed:', err);
    res.status(500).json({ error: 'Unable to remove address.' });
  }
});

// Wishlist CRUD
authRouter.get('/users/me/wishlist', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select({
        externalId: products.externalId,
      })
      .from(wishlists)
      .innerJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.userId, req.authUser!.dbId));

    res.json({ productIds: rows.map((r) => r.externalId) });
  } catch (err) {
    console.error('Fetch wishlist failed:', err);
    res.status(500).json({ error: 'Failed to load wishlist.' });
  }
});

authRouter.post('/users/me/wishlist/:productId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const externalId = String(req.params.productId || '').trim();
    const prod = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.externalId, externalId))
      .limit(1);

    if (prod.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    await db
      .insert(wishlists)
      .values({ userId: req.authUser!.dbId, productId: prod[0].id })
      .onConflictDoNothing();

    res.status(201).json({ ok: true, productId: externalId });
  } catch (err) {
    console.error('Add wishlist failed:', err);
    res.status(500).json({ error: 'Unable to update wishlist.' });
  }
});

authRouter.delete('/users/me/wishlist/:productId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const externalId = String(req.params.productId || '').trim();
    const prod = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.externalId, externalId))
      .limit(1);

    if (prod.length > 0) {
      await db
        .delete(wishlists)
        .where(and(eq(wishlists.userId, req.authUser!.dbId), eq(wishlists.productId, prod[0].id)));
    }
    res.json({ ok: true, productId: externalId });
  } catch (err) {
    console.error('Remove wishlist failed:', err);
    res.status(500).json({ error: 'Unable to remove wishlist item.' });
  }
});

// User Notifications
authRouter.get('/users/me/notifications', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.userId, req.authUser!.dbId), ne(notifications.audience, 'admin')))
      .orderBy(desc(notifications.createdAt))
      .limit(30);
    res.json({ notifications: rows });
  } catch (err) {
    console.error('Fetch notifications failed:', err);
    res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

authRouter.patch('/users/me/notifications/:id/read', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid notification ID.' });
      return;
    }
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, req.authUser!.dbId)));
    res.json({ ok: true });
  } catch (err) {
    console.error('Notification update failed:', err);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
});

// Also check admin status cleanly
authRouter.get('/auth/admin-status', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.authUser!.isAdmin) {
      res.json({ isAdmin: false });
      return;
    }
    const adminRec = await db
      .select({ accessLevel: admins.accessLevel, isActive: admins.isActive })
      .from(admins)
      .where(eq(admins.userId, req.authUser!.dbId))
      .limit(1);
    res.json({
      isAdmin: adminRec.length > 0 && adminRec[0].isActive,
      accessLevel: adminRec[0]?.accessLevel || 'super_admin',
    });
  } catch (err) {
    console.error('Admin status check failed:', err);
    res.status(500).json({ error: 'Unable to check admin status.' });
  }
});
