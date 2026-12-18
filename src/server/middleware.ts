import { and, eq, gt, isNull } from 'drizzle-orm';
import type { NextFunction, Request, Response } from 'express';
import { db } from '../db/index.ts';
import { adminActivityLogs, admins, notifications, userSessions, users } from '../db/schema.ts';
import { adminAuth, firebaseProjectId } from '../lib/firebase-admin.ts';
import {
  getClientIp,
  hashToken,
  isAdminEmailAllowed,
  parseCookieValue,
  SESSION_COOKIE_NAME,
  verifySignedSessionToken,
} from './security.ts';

export interface AuthUserContext {
  dbId: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin';
  status: string;
  emailVerified: boolean;
  preferredLocale: string;
  newsletterOptIn: boolean;
  isAdmin: boolean;
  sessionId?: string;
  authSource: 'session' | 'firebase';
}

export interface AuthRequest extends Request {
  authUser?: AuthUserContext;
  authViaCookieOnly?: boolean;
}

export async function syncAdminMembership(userId: number, email: string): Promise<boolean> {
  const cleanEmail = email.trim().toLowerCase();
  const isAllowlisted = isAdminEmailAllowed(cleanEmail);

  const existingAdmin = await db
    .select()
    .from(admins)
    .where(eq(admins.userId, userId))
    .limit(1);

  if (existingAdmin.length > 0) {
    return Boolean(existingAdmin[0].isActive);
  }

  if (isAllowlisted) {
    await db
      .update(users)
      .set({ role: 'admin', updatedAt: new Date() })
      .where(eq(users.id, userId));

    await db
      .insert(admins)
      .values({
        userId,
        email: cleanEmail,
        accessLevel: 'super_admin',
        isActive: true,
      })
      .onConflictDoNothing({ target: admins.userId });
    return true;
  }

  return false;
}

export async function resolveOptionalAuth(req: AuthRequest): Promise<AuthUserContext | null> {
  const authHeader = req.headers.authorization || '';
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  const bearerToken = bearerMatch ? bearerMatch[1].trim() : null;
  const cookieToken = !bearerToken
    ? parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME)
    : null;

  const rawToken = bearerToken || cookieToken;
  req.authViaCookieOnly = !bearerToken && Boolean(cookieToken);

  if (!rawToken) return null;

  // 1. Server-issued session token (tzs_...)
  if (rawToken.startsWith('tzs_')) {
    const payload = verifySignedSessionToken(rawToken);
    if (!payload) return null;

    const tokenHash = hashToken(rawToken);
    const rows = await db
      .select({
        session: userSessions,
        user: users,
      })
      .from(userSessions)
      .innerJoin(users, eq(userSessions.userId, users.id))
      .where(
        and(
          eq(userSessions.sessionId, payload.sid),
          eq(userSessions.tokenHash, tokenHash),
          isNull(userSessions.revokedAt),
          gt(userSessions.expiresAt, new Date())
        )
      )
      .limit(1);

    if (rows.length === 0) return null;
    const { user, session } = rows[0];
    if (user.status === 'suspended') return null;

    let isAdmin = false;
    if (user.role === 'admin' || isAdminEmailAllowed(user.email)) {
      if (user.emailVerified) {
        isAdmin = await syncAdminMembership(user.id, user.email);
      }
    }

    return {
      dbId: user.id,
      uid: user.uid,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: isAdmin ? 'admin' : 'customer',
      status: user.status,
      emailVerified: user.emailVerified,
      preferredLocale: user.preferredLocale,
      newsletterOptIn: user.newsletterOptIn,
      isAdmin,
      sessionId: session.sessionId,
      authSource: 'session',
    };
  }

  // 2. Firebase ID token (verified cryptographically against Google certs)
  if (!firebaseProjectId) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(rawToken);
    const uid = decoded.uid;
    const email = (decoded.email || '').trim().toLowerCase();
    if (!email) return null;

    const emailVerified = Boolean(decoded.email_verified);
    const displayName = typeof decoded.name === 'string' ? decoded.name.slice(0, 120) : '';
    const isAllowlistedAdmin = emailVerified && isAdminEmailAllowed(email);

    // Atomic upsert into PostgreSQL users table (match uid first, or link by email if account exists)
    const existingByUid = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    let userRow = existingByUid[0];

    if (!userRow) {
      const existingByEmail = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingByEmail.length > 0) {
        const updated = await db
          .update(users)
          .set({
            emailVerified: existingByEmail[0].emailVerified || emailVerified,
            fullName: existingByEmail[0].fullName || displayName,
            lastLoginAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingByEmail[0].id))
          .returning();
        userRow = updated[0];
      } else {
        const inserted = await db
          .insert(users)
          .values({
            uid,
            email,
            fullName: displayName,
            phone: '',
            role: isAllowlistedAdmin ? 'admin' : 'customer',
            status: 'active',
            emailVerified,
            preferredLocale: 'en',
            newsletterOptIn: true,
            lastLoginAt: new Date(),
          })
          .onConflictDoUpdate({
            target: users.uid,
            set: {
              email,
              emailVerified,
              lastLoginAt: new Date(),
              updatedAt: new Date(),
            },
          })
          .returning();
        userRow = inserted[0];
      }
    } else if (userRow.emailVerified !== emailVerified && emailVerified) {
      const updated = await db
        .update(users)
        .set({ emailVerified: true, lastLoginAt: new Date(), updatedAt: new Date() })
        .where(eq(users.id, userRow.id))
        .returning();
      userRow = updated[0];
    }

    if (userRow.status === 'suspended') return null;

    let isAdmin = false;
    if (emailVerified && (userRow.role === 'admin' || isAllowlistedAdmin)) {
      isAdmin = await syncAdminMembership(userRow.id, userRow.email);
    }

    return {
      dbId: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      fullName: userRow.fullName,
      phone: userRow.phone,
      role: isAdmin ? 'admin' : 'customer',
      status: userRow.status,
      emailVerified: userRow.emailVerified,
      preferredLocale: userRow.preferredLocale,
      newsletterOptIn: userRow.newsletterOptIn,
      isAdmin,
      authSource: 'firebase',
    };
  } catch {
    return null;
  }
}

function checkCookieCsrf(req: AuthRequest, res: Response): boolean {
  if (!req.authViaCookieOnly) return true;
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true;

  const requestHost = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().toLowerCase();
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const hasCustomHeader = Boolean(req.headers['x-requested-with']);

  if (origin) {
    try {
      if (new URL(origin).host.toLowerCase() === requestHost) return true;
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return false;
    }
  }
  if (referer) {
    try {
      if (new URL(referer).host.toLowerCase() === requestHost) return true;
    } catch {
      res.status(403).json({ error: 'Invalid request referer.' });
      return false;
    }
  }
  if (hasCustomHeader) return true;

  res.status(403).json({ error: 'Cross-site request validation failed.' });
  return false;
}

export async function attachAuthOptional(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    req.authUser = (await resolveOptionalAuth(req)) ?? undefined;
  } catch {
    req.authUser = undefined;
  }
  next();
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await resolveOptionalAuth(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    if (user.status === 'suspended') {
      res.status(403).json({ error: 'This account has been suspended.' });
      return;
    }
    if (!checkCookieCsrf(req, res)) return;
    req.authUser = user;
    next();
  } catch (err) {
    console.error('Authentication check failed:', err);
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

export async function requireVerifiedUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await requireAuth(req, res, () => {
    if (!req.authUser?.emailVerified) {
      res.status(403).json({ error: 'Email verification is required for this action.' });
      return;
    }
    next();
  });
}

export async function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await requireAuth(req, res, () => {
    if (!req.authUser?.emailVerified) {
      res.status(403).json({ error: 'Verified email required for administrator access.' });
      return;
    }
    if (!req.authUser.isAdmin || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    next();
  });
}

export async function logAdminActivity(params: {
  adminUserId?: number | null;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, unknown>;
  req?: Request;
}): Promise<void> {
  try {
    await db.insert(adminActivityLogs).values({
      adminUserId: params.adminUserId ?? null,
      adminEmail: params.adminEmail,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId || '',
      details: params.details || {},
      ipAddress: params.req ? getClientIp(params.req) : '',
    });
  } catch (err) {
    console.error('Failed to write admin activity log:', err);
  }
}

export async function createNotification(params: {
  userId?: number | null;
  audience: 'customer' | 'admin';
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.insert(notifications).values({
      userId: params.userId ?? null,
      audience: params.audience,
      type: params.type,
      title: params.title,
      message: params.message,
      metadata: params.metadata || {},
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
}
