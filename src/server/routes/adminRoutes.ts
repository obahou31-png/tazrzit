import crypto from 'crypto';
import { and, asc, desc, eq, inArray, isNull, or } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { db } from '../../db/index.ts';
import { runCuratedSeed, ensureDatabaseSeeded } from '../../db/seed.ts';
import {
  adminActivityLogs,
  admins,
  categories,
  collections,
  conciergeInquiries,
  coupons,
  inventory,
  newsletterSubscribers,
  notifications,
  orderItems,
  orders,
  payments,
  product3dModels,
  productImages,
  productVariants,
  productVideos,
  products,
  reviews,
  shipping,
  shippingMethods,
  userSessions,
  users,
  websiteSettings,
} from '../../db/schema.ts';
import {
  mapCategoryRow,
  mapCollectionRow,
  mapCouponRow,
  mapOrderRow,
  mapReviewRow,
  mapUserRow,
  toDbOrderStatus,
} from '../mappers.ts';
import {
  type AuthRequest,
  createNotification,
  logAdminActivity,
  requireAdmin,
  syncAdminMembership,
} from '../middleware.ts';
import {
  clearSessionCookie,
  createRateLimiter,
  generateOpaqueToken,
  getClientIp,
  hashToken,
  isAdminEmailAllowed,
  isSafeMediaUrl,
  isValidEmail,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '../security.ts';
import { loadProductBundles } from './catalogRoutes.ts';

export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const adminRouter = Router();

const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  keyPrefix: 'admin_login',
});

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
  '.webm',
  '.glb',
  '.gltf',
]);

const ALLOWED_MIME_PREFIXES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'model/gltf-binary',
  'model/gltf+json',
  'application/octet-stream',
  'application/json',
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
    const mediaKind =
      safeExt === '.glb' || safeExt === '.gltf'
        ? 'model3d'
        : safeExt === '.mp4' || safeExt === '.webm'
          ? 'video'
          : 'image';
    const rand = crypto.randomBytes(8).toString('hex');
    cb(null, `tazrzit_${mediaKind}_${Date.now()}_${rand}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 45 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Unsupported file extension. Allowed: JPG, PNG, WEBP, MP4, WEBM, GLB, GLTF.'));
      return;
    }
    if (mime && !ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix))) {
      cb(new Error('Unsupported file MIME type.'));
      return;
    }
    cb(null, true);
  },
});

function validateUploadedFileSignature(filePath: string, ext: string, sizeBytes: number): string | null {
  if (ext === '.jpg' || ext === '.jpeg' || ext === '.png' || ext === '.webp') {
    if (sizeBytes > 12 * 1024 * 1024) return 'Image exceeds 12 MB limit.';
  } else if (ext === '.glb' || ext === '.gltf') {
    if (sizeBytes > 30 * 1024 * 1024) return '3D model exceeds 30 MB limit.';
  } else if (ext === '.mp4' || ext === '.webm') {
    if (sizeBytes > 45 * 1024 * 1024) return 'Video exceeds 45 MB limit.';
  }

  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, header, 0, 16, 0);
    if (bytesRead < 4) return 'Uploaded file is empty or corrupted.';

    if (ext === '.jpg' || ext === '.jpeg') {
      if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) {
        return 'File signature does not match JPEG format.';
      }
    } else if (ext === '.png') {
      if (
        header[0] !== 0x89 ||
        header[1] !== 0x50 ||
        header[2] !== 0x4e ||
        header[3] !== 0x47
      ) {
        return 'File signature does not match PNG format.';
      }
    } else if (ext === '.webp') {
      if (
        header.subarray(0, 4).toString('ascii') !== 'RIFF' ||
        header.subarray(8, 12).toString('ascii') !== 'WEBP'
      ) {
        return 'File signature does not match WEBP format.';
      }
    } else if (ext === '.mp4') {
      if (header.subarray(4, 8).toString('ascii') !== 'ftyp') {
        return 'File signature does not match MP4 container.';
      }
    } else if (ext === '.webm') {
      if (header[0] !== 0x1a || header[1] !== 0x45 || header[2] !== 0xdf || header[3] !== 0xa3) {
        return 'File signature does not match WebM EBML container.';
      }
    } else if (ext === '.glb') {
      if (header.subarray(0, 4).toString('ascii') !== 'glTF') {
        return 'File signature does not match GLB binary glTF format.';
      }
    } else if (ext === '.gltf') {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || !('asset' in parsed)) {
        return 'GLTF file must be valid JSON containing a glTF "asset" header.';
      }
    }
    return null;
  } catch {
    return 'Unable to validate uploaded media file structure.';
  } finally {
    fs.closeSync(fd);
  }
}

export function handleAdminUpload(req: AuthRequest, res: Response): void {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Upload failed.',
      });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No media file received.' });
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, req.file.filename);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    const ext = path.extname(req.file.filename).toLowerCase();
    const signatureError = validateUploadedFileSignature(resolved, ext, req.file.size);
    if (signatureError) {
      try {
        fs.unlinkSync(resolved);
      } catch {
        // ignore cleanup error
      }
      res.status(400).json({ error: signatureError });
      return;
    }

    const mediaType =
      ext === '.glb' || ext === '.gltf'
        ? 'model3d'
        : ext === '.mp4' || ext === '.webm'
          ? 'video'
          : 'image';

    await logAdminActivity({
      adminUserId: req.authUser?.dbId,
      adminEmail: req.authUser?.email || 'admin',
      action: 'upload_media',
      targetType: mediaType,
      targetId: req.file.filename,
      details: {
        originalName: req.file.originalname,
        sizeBytes: req.file.size,
      },
      req,
    });

    res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      mediaType,
      sizeBytes: req.file.size,
      originalName: req.file.originalname,
    });
  });
}

// POST /api/admin/auth/login (dedicated administrator authentication)
adminRouter.post('/admin/auth/login', adminLoginLimiter, async (req: Request, res: Response) => {
  try {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 160) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Administrator email and password are required.' });
      return;
    }

    if (!isAdminEmailAllowed(email)) {
      res.status(403).json({ error: 'Account is not authorized for administration.' });
      return;
    }

    const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (found.length === 0) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const userRow = found[0];
    if (userRow.status === 'suspended' || !userRow.emailVerified) {
      res.status(403).json({ error: 'Verified active administrator account required.' });
      return;
    }

    const valid = await verifyPassword(password, userRow.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const isAdminActive = await syncAdminMembership(userRow.id, userRow.email);
    if (!isAdminActive) {
      res.status(403).json({ error: 'Administrator role is disabled.' });
      return;
    }

    const sessionId = `sess_${generateOpaqueToken(12)}`;
    const maxAgeMs = rememberMe ? 12 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + maxAgeMs);
    const token = signSessionToken({
      sid: sessionId,
      uid: userRow.uid,
      adm: true,
      exp: expiresAt.getTime(),
    });

    await db.insert(userSessions).values({
      sessionId,
      userId: userRow.id,
      tokenHash: hashToken(token),
      isAdminSession: true,
      rememberMe,
      ipAddress: getClientIp(req),
      userAgent: (req.headers['user-agent'] || '').slice(0, 240),
      expiresAt,
    });

    await db
      .update(admins)
      .set({ lastAdminLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(admins.userId, userRow.id));

    await logAdminActivity({
      adminUserId: userRow.id,
      adminEmail: userRow.email,
      action: 'admin_login',
      targetType: 'session',
      targetId: sessionId,
      req,
    });

    if (rememberMe) {
      setSessionCookie(req, res, token, maxAgeMs);
    }

    res.json({
      token,
      user: mapUserRow({ ...userRow, role: 'admin' }),
      isAdmin: true,
    });
  } catch (err) {
    console.error('Admin login failed:', err);
    res.status(500).json({ error: 'Unable to authenticate administrator.' });
  }
});

// POST /api/admin/auth/logout
adminRouter.post('/admin/auth/logout', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    if (req.authUser?.sessionId) {
      await db
        .update(userSessions)
        .set({ revokedAt: new Date() })
        .where(eq(userSessions.sessionId, req.authUser.sessionId));
    }
    await logAdminActivity({
      adminUserId: req.authUser?.dbId,
      adminEmail: req.authUser!.email,
      action: 'admin_logout',
      targetType: 'session',
      targetId: req.authUser?.sessionId || '',
      req,
    });
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch (err) {
    console.error('Admin logout error:', err);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  }
});

// Protect all remaining /api/admin/* endpoints strictly
adminRouter.use('/admin', requireAdmin);

// POST /api/admin/uploads
adminRouter.post('/admin/uploads', handleAdminUpload);

// GET /api/admin/dashboard (KPIs, stats, low stock alerts, logs)
adminRouter.get('/admin/dashboard', async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const [allOrders, allUsers, allProducts, lowStockRows, recentLogs, adminNotifs] =
      await Promise.all([
        db.select().from(orders),
        db.select({ id: users.id, status: users.status }).from(users),
        db.select({ id: products.id, status: products.status }).from(products),
        db
          .select({
            externalId: products.externalId,
            sku: products.sku,
            titleEn: products.titleEn,
            stockQuantity: inventory.stockQuantity,
            lowStockThreshold: inventory.lowStockThreshold,
          })
          .from(inventory)
          .innerJoin(products, eq(inventory.productId, products.id)),
        db.select().from(adminActivityLogs).orderBy(desc(adminActivityLogs.createdAt)).limit(25),
        db
          .select()
          .from(notifications)
          .where(eq(notifications.audience, 'admin'))
          .orderBy(desc(notifications.createdAt))
          .limit(20),
      ]);

    const activeOrders = allOrders.filter(
      (o) => o.status !== 'cancelled' && o.status !== 'refunded'
    );
    const grossRevenueMad = activeOrders.reduce((sum, o) => sum + o.totalMad, 0);
    const paidRevenueMad = allOrders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalMad, 0);

    const statusCounts: Record<string, number> = {};
    for (const o of allOrders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    res.json({
      stats: {
        grossRevenueMad,
        paidRevenueMad,
        totalOrders: allOrders.length,
        pendingOrders: statusCounts['pending'] || 0,
        statusCounts,
        totalCustomers: allUsers.length,
        activeCustomers: allUsers.filter((u) => u.status === 'active').length,
        totalProducts: allProducts.length,
        publishedProducts: allProducts.filter((p) => p.status === 'published').length,
        lowStockCount: lowStockRows.filter((r) => r.stockQuantity <= r.lowStockThreshold).length,
      },
      lowStockItems: lowStockRows.filter((r) => r.stockQuantity <= r.lowStockThreshold),
      recentLogs,
      notifications: adminNotifs,
    });
  } catch (err) {
    console.error('Admin dashboard stats failed:', err);
    res.status(500).json({ error: 'Unable to load dashboard analytics.' });
  }
});

// POST /api/admin/catalog/seed
adminRouter.post('/admin/catalog/seed', async (req: AuthRequest, res: Response) => {
  try {
    await runCuratedSeed(true, req.authUser!.email);
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'seed_catalog',
      targetType: 'catalog',
      targetId: 'curated',
      req,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Admin seed catalog failed:', err);
    res.status(500).json({ error: 'Catalog sync failed.' });
  }
});

// GET /api/admin/products (all statuses: published, draft, archived)
adminRouter.get('/admin/products', async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(products).orderBy(asc(products.id));
    res.json({ products: await loadProductBundles(rows) });
  } catch (err) {
    console.error('Admin products list failed:', err);
    res.status(500).json({ error: 'Failed to load admin product list.' });
  }
});

async function upsertProductFromAdmin(body: Record<string, unknown>, isNew: boolean, forcedId?: string) {
  const rawExternalId =
    forcedId ||
    (typeof body.id === 'string' && body.id.trim()) ||
    (typeof body.slug === 'string' && body.slug.trim()) ||
    `prod_${Date.now()}`;
  const externalId = rawExternalId.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
  const slug = (
    (typeof body.slug === 'string' && body.slug.trim()) ||
    externalId
  )
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .toLowerCase()
    .slice(0, 80);
  const sku =
    (typeof body.sku === 'string' && body.sku.trim().slice(0, 40)) ||
    `TZ-${Date.now().toString().slice(-6)}`;

  const titleObj = (body.title && typeof body.title === 'object' ? body.title : {}) as Record<string, unknown>;
  const subtitleObj = (body.subtitle && typeof body.subtitle === 'object' ? body.subtitle : {}) as Record<string, unknown>;
  const descObj = (body.description && typeof body.description === 'object' ? body.description : {}) as Record<string, unknown>;
  const purObj = (body.silverPurity && typeof body.silverPurity === 'object' ? body.silverPurity : {}) as Record<string, unknown>;
  const dimObj = (body.dimensionsSummary && typeof body.dimensionsSummary === 'object' ? body.dimensionsSummary : {}) as Record<string, unknown>;
  const origObj = (body.origin && typeof body.origin === 'object' ? body.origin : {}) as Record<string, unknown>;
  const craftObj = (body.craftsmanshipNote && typeof body.craftsmanshipNote === 'object' ? body.craftsmanshipNote : {}) as Record<string, unknown>;

  const titleEn = String(titleObj.en || body.name || '').trim().slice(0, 160);
  if (!titleEn) {
    throw Object.assign(new Error('Product title (EN) is required.'), { statusCode: 400 });
  }

  const priceMad = Math.max(1, Math.min(250000, Math.round(Number(body.priceMad) || 0)));
  const rawSale = body.salePriceMad !== undefined && body.salePriceMad !== null && body.salePriceMad !== ''
    ? Math.round(Number(body.salePriceMad))
    : null;
  const salePriceMad = rawSale && rawSale > 0 && rawSale < priceMad ? rawSale : null;

  const stockQuantity = Math.max(0, Math.min(10000, Math.floor(Number(body.stockQuantity) || 0)));
  const categorySlug = typeof body.categorySlug === 'string' ? body.categorySlug.trim().slice(0, 80) : 'rings';
  const collectionSlug =
    typeof body.collectionSlug === 'string' ? body.collectionSlug.trim().slice(0, 80) : 'tiznit-sovereign';
  const sizingCategory =
    body.sizingCategory === 'ring' || body.sizingCategory === 'bracelet' ? body.sizingCategory : 'none';
  const status =
    body.status === 'draft' || body.status === 'archived' ? body.status : 'published';

  const images = Array.isArray(body.images)
    ? body.images
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0 && isSafeMediaUrl(u))
        .slice(0, 12)
        .map((u) => u.trim().slice(0, 500))
    : [];
  const videoUrl =
    typeof body.videoUrl === 'string' && isSafeMediaUrl(body.videoUrl)
      ? body.videoUrl.trim().slice(0, 500)
      : '';
  const model3dUrl =
    typeof body.model3dUrl === 'string' && isSafeMediaUrl(body.model3dUrl)
      ? body.model3dUrl.trim().slice(0, 500)
      : '';
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 16)
    : [];
  const variants = Array.isArray(body.variants)
    ? body.variants.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).slice(0, 16)
    : ['925 Silver'];

  const [catRow, colRow] = await Promise.all([
    db.select({ id: categories.id }).from(categories).where(eq(categories.slug, categorySlug)).limit(1),
    db.select({ id: collections.id }).from(collections).where(eq(collections.slug, collectionSlug)).limit(1),
  ]);

  const savedProduct = await db.transaction(async (tx) => {
    const values = {
      externalId,
      sku,
      slug,
      categoryId: catRow[0]?.id ?? null,
      collectionId: colRow[0]?.id ?? null,
      categorySlug,
      collectionSlug,
      sizingCategory,
      titleEn,
      titleFr: String(titleObj.fr || titleEn).trim().slice(0, 160),
      titleAr: String(titleObj.ar || titleEn).trim().slice(0, 160),
      subtitleEn: String(subtitleObj.en || '').trim().slice(0, 220),
      subtitleFr: String(subtitleObj.fr || subtitleObj.en || '').trim().slice(0, 220),
      subtitleAr: String(subtitleObj.ar || subtitleObj.en || '').trim().slice(0, 220),
      descriptionEn: String(descObj.en || '').trim().slice(0, 3000),
      descriptionFr: String(descObj.fr || descObj.en || '').trim().slice(0, 3000),
      descriptionAr: String(descObj.ar || descObj.en || '').trim().slice(0, 3000),
      materialsEn: String(purObj.en || '925 Sterling Silver').trim().slice(0, 120),
      materialsFr: String(purObj.fr || purObj.en || 'Argent Massif 925').trim().slice(0, 120),
      materialsAr: String(purObj.ar || purObj.en || 'فضة خالصة 925').trim().slice(0, 120),
      dimensionsEn: String(dimObj.en || 'Atelier Standard').trim().slice(0, 200),
      dimensionsFr: String(dimObj.fr || dimObj.en || 'Calibre Atelier').trim().slice(0, 200),
      dimensionsAr: String(dimObj.ar || dimObj.en || 'قياس المحترف').trim().slice(0, 200),
      originEn: String(origObj.en || 'Tiznit, Morocco').trim().slice(0, 120),
      originFr: String(origObj.fr || origObj.en || 'Tiznit, Maroc').trim().slice(0, 120),
      originAr: String(origObj.ar || origObj.en || 'تيزنيت، المغرب').trim().slice(0, 120),
      craftsmanshipNoteEn: String(craftObj.en || '').trim().slice(0, 1500),
      craftsmanshipNoteFr: String(craftObj.fr || craftObj.en || '').trim().slice(0, 1500),
      craftsmanshipNoteAr: String(craftObj.ar || craftObj.en || '').trim().slice(0, 1500),
      priceMad,
      salePriceMad,
      weightGrams: Math.max(0, Math.min(5000, Number(body.weightGrams) || 0)),
      status,
      featured: Boolean(body.featured),
      bestSeller: Boolean(body.bestSeller),
      newArrival: Boolean(body.newArrival),
      defaultWideBand: Boolean(body.defaultWideBand),
      tags,
      seoTitle: (typeof body.seoTitle === 'string' && body.seoTitle.trim() ? body.seoTitle : titleEn).slice(0, 160),
      seoDescription: (typeof body.seoDescription === 'string' && body.seoDescription.trim()
        ? body.seoDescription
        : String(subtitleObj.en || titleEn)
      ).slice(0, 320),
      updatedAt: new Date(),
    };

    let row: typeof products.$inferSelect;
    if (isNew) {
      const existing = await tx
        .select({ id: products.id })
        .from(products)
        .where(or(eq(products.externalId, externalId), eq(products.sku, sku)))
        .limit(1);
      if (existing.length > 0) {
        throw Object.assign(new Error('A product with this ID or SKU already exists.'), { statusCode: 409 });
      }
      [row] = await tx.insert(products).values(values).returning();
    } else {
      const existing = await tx
        .select()
        .from(products)
        .where(eq(products.externalId, externalId))
        .limit(1);
      if (existing.length === 0) {
        [row] = await tx.insert(products).values(values).returning();
      } else {
        [row] = await tx
          .update(products)
          .set({ ...values, externalId: existing[0].externalId })
          .where(eq(products.id, existing[0].id))
          .returning();
      }
    }

    // Inventory upsert
    await tx
      .insert(inventory)
      .values({
        productId: row.id,
        stockQuantity,
        inStock: stockQuantity > 0 && body.inStock !== false,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: inventory.productId,
        set: {
          stockQuantity,
          inStock: stockQuantity > 0 && body.inStock !== false,
          updatedAt: new Date(),
        },
      });

    // Replace media & variants cleanly
    await tx.delete(productImages).where(eq(productImages.productId, row.id));
    if (images.length > 0) {
      await tx.insert(productImages).values(
        images.map((url, idx) => ({
          productId: row.id,
          url,
          altText: titleEn,
          isPrimary: idx === 0,
          sortOrder: idx,
        }))
      );
    }

    await tx.delete(productVideos).where(eq(productVideos.productId, row.id));
    if (videoUrl) {
      await tx.insert(productVideos).values({
        productId: row.id,
        url: videoUrl,
        title: titleEn,
        mimeType: videoUrl.endsWith('.webm') ? 'video/webm' : 'video/mp4',
        isPrimary: true,
      });
    }

    await tx.delete(product3dModels).where(eq(product3dModels.productId, row.id));
    if (model3dUrl) {
      await tx.insert(product3dModels).values({
        productId: row.id,
        url: model3dUrl,
        format: model3dUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
        mimeType: model3dUrl.toLowerCase().endsWith('.gltf')
          ? 'model/gltf+json'
          : 'model/gltf-binary',
        isPrimary: true,
      });
    }

    await tx.delete(productVariants).where(eq(productVariants.productId, row.id));
    if (variants.length > 0) {
      await tx.insert(productVariants).values(
        variants.map((name, idx) => ({
          productId: row.id,
          name,
          stockQuantity,
          isDefault: idx === 0,
        }))
      );
    }

    return row;
  });

  const [bundle] = await loadProductBundles([savedProduct]);
  return bundle;
}

// POST /api/admin/products
adminRouter.post('/admin/products', async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const created = await upsertProductFromAdmin(req.body ?? {}, true);
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'create_product',
      targetType: 'product',
      targetId: created.id,
      details: { sku: created.sku },
      req,
    });
    res.status(201).json({ product: created });
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode: number }).statusCode)
        : 500;
    const msg = statusCode < 500 && err instanceof Error ? err.message : 'Unable to create product.';
    if (statusCode >= 500) console.error('Admin create product error:', err);
    res.status(statusCode).json({ error: msg });
  }
});

// PUT /api/admin/products/:id
adminRouter.put('/admin/products/:id', async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const id = String(req.params.id || '').trim();
    const updated = await upsertProductFromAdmin(req.body ?? {}, false, id);
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'update_product',
      targetType: 'product',
      targetId: updated.id,
      details: { sku: updated.sku },
      req,
    });
    res.json({ product: updated });
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode: number }).statusCode)
        : 500;
    const msg = statusCode < 500 && err instanceof Error ? err.message : 'Unable to update product.';
    if (statusCode >= 500) console.error('Admin update product error:', err);
    res.status(statusCode).json({ error: msg });
  }
});

// PATCH /api/admin/products/:id/status (publish / unpublish / archive)
adminRouter.patch('/admin/products/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    const status = req.body?.status;
    if (status !== 'published' && status !== 'draft' && status !== 'archived') {
      res.status(400).json({ error: 'Status must be published, draft, or archived.' });
      return;
    }
    const updated = await db
      .update(products)
      .set({ status, updatedAt: new Date() })
      .where(eq(products.externalId, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'set_product_status',
      targetType: 'product',
      targetId: id,
      details: { status },
      req,
    });
    res.json({ ok: true, status });
  } catch (err) {
    console.error('Admin product status error:', err);
    res.status(500).json({ error: 'Unable to update product status.' });
  }
});

// DELETE /api/admin/products/:id
adminRouter.delete('/admin/products/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    const found = await db
      .select({ id: products.id, sku: products.sku })
      .from(products)
      .where(eq(products.externalId, id))
      .limit(1);
    if (found.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const usedInOrders = await db
      .select({ id: orderItems.id })
      .from(orderItems)
      .where(eq(orderItems.productId, found[0].id))
      .limit(1);

    if (usedInOrders.length > 0) {
      // Preserve referential integrity for existing orders by archiving instead of hard delete
      await db
        .update(products)
        .set({ status: 'archived', updatedAt: new Date() })
        .where(eq(products.id, found[0].id));
    } else {
      await db.delete(products).where(eq(products.id, found[0].id));
    }

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: usedInOrders.length > 0 ? 'archive_product' : 'delete_product',
      targetType: 'product',
      targetId: id,
      req,
    });
    res.json({ ok: true, archivedInsteadOfDeleted: usedInOrders.length > 0 });
  } catch (err) {
    console.error('Admin delete product error:', err);
    res.status(500).json({ error: 'Unable to delete product.' });
  }
});

// PATCH /api/admin/inventory/:id
adminRouter.patch('/admin/inventory/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    const stockQuantity = Math.max(0, Math.min(10000, Math.floor(Number(req.body?.stockQuantity ?? 0))));
    const found = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.externalId, id))
      .limit(1);
    if (found.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    await db
      .insert(inventory)
      .values({
        productId: found[0].id,
        stockQuantity,
        inStock: stockQuantity > 0,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: inventory.productId,
        set: { stockQuantity, inStock: stockQuantity > 0, updatedAt: new Date() },
      });

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'update_inventory',
      targetType: 'inventory',
      targetId: id,
      details: { stockQuantity },
      req,
    });
    res.json({ ok: true, stockQuantity, inStock: stockQuantity > 0 });
  } catch (err) {
    console.error('Inventory update error:', err);
    res.status(500).json({ error: 'Unable to update stock.' });
  }
});

// Categories CRUD
adminRouter.post('/admin/categories', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body ?? {};
    const slug = String(body.slug || '').trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '-').slice(0, 80);
    const externalId = String(body.id || `cat_${slug}`).replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
    const nameObj = (body.name && typeof body.name === 'object' ? body.name : {}) as Record<string, unknown>;
    const descObj = (body.description && typeof body.description === 'object' ? body.description : {}) as Record<string, unknown>;
    const nameEn = String(nameObj.en || '').trim().slice(0, 120);
    if (!slug || !nameEn) {
      res.status(400).json({ error: 'Category slug and name are required.' });
      return;
    }

    const [row] = await db
      .insert(categories)
      .values({
        externalId,
        slug,
        nameEn,
        nameFr: String(nameObj.fr || nameEn).trim().slice(0, 120),
        nameAr: String(nameObj.ar || nameEn).trim().slice(0, 120),
        descriptionEn: String(descObj.en || '').trim().slice(0, 600),
        descriptionFr: String(descObj.fr || descObj.en || '').trim().slice(0, 600),
        descriptionAr: String(descObj.ar || descObj.en || '').trim().slice(0, 600),
        imagePath: typeof body.imagePath === 'string' && isSafeMediaUrl(body.imagePath) ? body.imagePath.slice(0, 500) : '',
        sortOrder: Math.max(0, Math.min(1000, Number(body.sortOrder) || 1)),
        isActive: true,
      })
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          nameEn,
          nameFr: String(nameObj.fr || nameEn).trim().slice(0, 120),
          nameAr: String(nameObj.ar || nameEn).trim().slice(0, 120),
          descriptionEn: String(descObj.en || '').trim().slice(0, 600),
          descriptionFr: String(descObj.fr || descObj.en || '').trim().slice(0, 600),
          descriptionAr: String(descObj.ar || descObj.en || '').trim().slice(0, 600),
          imagePath: typeof body.imagePath === 'string' && isSafeMediaUrl(body.imagePath) ? body.imagePath.slice(0, 500) : '',
          sortOrder: Math.max(0, Math.min(1000, Number(body.sortOrder) || 1)),
          updatedAt: new Date(),
        },
      })
      .returning();

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'save_category',
      targetType: 'category',
      targetId: row.externalId,
      req,
    });
    res.status(201).json({ category: mapCategoryRow(row) });
  } catch (err) {
    console.error('Save category failed:', err);
    res.status(500).json({ error: 'Unable to save category.' });
  }
});

adminRouter.delete('/admin/categories/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    await db.delete(categories).where(eq(categories.externalId, id));
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'delete_category',
      targetType: 'category',
      targetId: id,
      req,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete category failed:', err);
    res.status(500).json({ error: 'Unable to delete category.' });
  }
});

// Collections CRUD
adminRouter.post('/admin/collections', async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body ?? {};
    const slug = String(body.slug || '').trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '-').slice(0, 80);
    const externalId = String(body.id || `col_${slug}`).replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
    const nameObj = (body.name && typeof body.name === 'object' ? body.name : {}) as Record<string, unknown>;
    const descObj = (body.description && typeof body.description === 'object' ? body.description : {}) as Record<string, unknown>;
    const nameEn = String(nameObj.en || '').trim().slice(0, 120);
    if (!slug || !nameEn) {
      res.status(400).json({ error: 'Collection slug and name are required.' });
      return;
    }

    const [row] = await db
      .insert(collections)
      .values({
        externalId,
        slug,
        region: typeof body.region === 'string' ? body.region.trim().slice(0, 80) : 'Morocco',
        nameEn,
        nameFr: String(nameObj.fr || nameEn).trim().slice(0, 120),
        nameAr: String(nameObj.ar || nameEn).trim().slice(0, 120),
        descriptionEn: String(descObj.en || '').trim().slice(0, 600),
        descriptionFr: String(descObj.fr || descObj.en || '').trim().slice(0, 600),
        descriptionAr: String(descObj.ar || descObj.en || '').trim().slice(0, 600),
        imagePath: typeof body.imagePath === 'string' && isSafeMediaUrl(body.imagePath) ? body.imagePath.slice(0, 500) : '',
        sortOrder: Math.max(0, Math.min(1000, Number(body.sortOrder) || 1)),
        isActive: true,
      })
      .onConflictDoUpdate({
        target: collections.slug,
        set: {
          region: typeof body.region === 'string' ? body.region.trim().slice(0, 80) : 'Morocco',
          nameEn,
          nameFr: String(nameObj.fr || nameEn).trim().slice(0, 120),
          nameAr: String(nameObj.ar || nameEn).trim().slice(0, 120),
          updatedAt: new Date(),
        },
      })
      .returning();

    res.status(201).json({ collection: mapCollectionRow(row) });
  } catch (err) {
    console.error('Save collection failed:', err);
    res.status(500).json({ error: 'Unable to save collection.' });
  }
});

// Orders Management
adminRouter.get('/admin/orders', async (_req: AuthRequest, res: Response) => {
  try {
    const orderRows = await db
      .select({
        order: orders,
        userUid: users.uid,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .limit(150);

    if (orderRows.length === 0) {
      res.json({ orders: [] });
      return;
    }

    const ids = orderRows.map((r) => r.order.id);
    const itemsRows = await db.select().from(orderItems).where(inArray(orderItems.orderId, ids));
    const itemsByOrder = new Map<number, typeof itemsRows>();
    for (const item of itemsRows) {
      const list = itemsByOrder.get(item.orderId) || [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }

    res.json({
      orders: orderRows.map((r) =>
        mapOrderRow(r.order, r.userUid, itemsByOrder.get(r.order.id) || [])
      ),
    });
  } catch (err) {
    console.error('Admin fetch orders failed:', err);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

adminRouter.patch('/admin/orders/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    const nextDbStatus = toDbOrderStatus(String(req.body?.status || 'pending'));
    const nextPaymentStatus =
      req.body?.paymentStatus === 'paid' ||
      req.body?.paymentStatus === 'refunded' ||
      req.body?.paymentStatus === 'gateway_unconfigured_pending'
        ? req.body.paymentStatus
        : 'cod_pending';
    const trackingCode =
      typeof req.body?.trackingCode === 'string' ? req.body.trackingCode.trim().slice(0, 64) : '';
    const carrierName =
      typeof req.body?.carrierName === 'string' ? req.body.carrierName.trim().slice(0, 64) : '';
    const adminNote =
      typeof req.body?.adminNote === 'string' ? req.body.adminNote.trim().slice(0, 500) : '';

    const updated = await db.transaction(async (tx) => {
      const found = await tx
        .select({ order: orders, userUid: users.uid })
        .from(orders)
        .innerJoin(users, eq(orders.userId, users.id))
        .where(or(eq(orders.externalId, id), eq(orders.orderNumber, id)))
        .limit(1);

      if (found.length === 0) {
        throw Object.assign(new Error('Order not found.'), { statusCode: 404 });
      }
      const prev = found[0].order;

      // Restore stock safely if transitioning into cancelled/refunded from a non-cancelled/non-refunded state
      const wasRestocked = prev.status === 'cancelled' || prev.status === 'refunded';
      const willRestock = nextDbStatus === 'cancelled' || nextDbStatus === 'refunded';
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, prev.id));

      if (!wasRestocked && willRestock) {
        for (const item of items) {
          const invRows = await tx
            .select()
            .from(inventory)
            .where(eq(inventory.productId, item.productId))
            .for('update')
            .limit(1);
          if (invRows.length > 0) {
            const nextQty = invRows[0].stockQuantity + item.quantity;
            await tx
              .update(inventory)
              .set({ stockQuantity: nextQty, inStock: nextQty > 0, updatedAt: new Date() })
              .where(eq(inventory.id, invRows[0].id));
          }
        }
      }

      const timestamps: Record<string, Date | null> = {};
      if (nextDbStatus === 'confirmed' && !prev.confirmedAt) timestamps.confirmedAt = new Date();
      if (nextDbStatus === 'shipped' && !prev.shippedAt) timestamps.shippedAt = new Date();
      if (nextDbStatus === 'delivered' && !prev.deliveredAt) timestamps.deliveredAt = new Date();
      if (nextDbStatus === 'cancelled' && !prev.cancelledAt) timestamps.cancelledAt = new Date();
      if (nextDbStatus === 'refunded' && !prev.refundedAt) timestamps.refundedAt = new Date();

      const [nextOrder] = await tx
        .update(orders)
        .set({
          status: nextDbStatus,
          paymentStatus: nextDbStatus === 'refunded' ? 'refunded' : nextPaymentStatus,
          trackingCode,
          carrierName: carrierName || prev.carrierName,
          adminNote,
          ...timestamps,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, prev.id))
        .returning();

      await tx
        .update(shipping)
        .set({
          trackingNumber: trackingCode,
          carrierName: carrierName || prev.carrierName,
          status:
            nextDbStatus === 'shipped'
              ? 'in_transit'
              : nextDbStatus === 'delivered'
                ? 'delivered'
                : nextDbStatus === 'cancelled'
                  ? 'cancelled'
                  : 'pending',
          shippedAt: nextDbStatus === 'shipped' ? new Date() : undefined,
          deliveredAt: nextDbStatus === 'delivered' ? new Date() : undefined,
          updatedAt: new Date(),
        })
        .where(eq(shipping.orderId, prev.id));

      await tx
        .update(payments)
        .set({
          status:
            nextDbStatus === 'refunded' || nextPaymentStatus === 'refunded'
              ? 'refunded'
              : nextPaymentStatus === 'paid'
                ? 'paid'
                : 'pending',
          paidAt: nextPaymentStatus === 'paid' ? new Date() : undefined,
          refundedAt:
            nextDbStatus === 'refunded' || nextPaymentStatus === 'refunded'
              ? new Date()
              : undefined,
          updatedAt: new Date(),
        })
        .where(eq(payments.orderId, prev.id));

      return { nextOrder, userUid: found[0].userUid, items };
    });

    await createNotification({
      userId: updated.nextOrder.userId,
      audience: 'customer',
      type: 'order_status',
      title: `Order ${updated.nextOrder.orderNumber} Updated`,
      message: `Your order status is now ${updated.nextOrder.status}${
        trackingCode ? ` (Tracking: ${trackingCode})` : ''
      }.`,
    });

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'update_order',
      targetType: 'order',
      targetId: updated.nextOrder.orderNumber,
      details: { status: nextDbStatus, paymentStatus: nextPaymentStatus, trackingCode },
      req,
    });

    res.json({
      order: mapOrderRow(updated.nextOrder, updated.userUid, updated.items),
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode: number }).statusCode)
        : 500;
    const msg = statusCode < 500 && err instanceof Error ? err.message : 'Unable to update order.';
    res.status(statusCode).json({ error: msg });
  }
});

// Customer Management (list, activate/suspend)
adminRouter.get('/admin/customers', async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(200);
    res.json({ customers: rows.map(mapUserRow) });
  } catch (err) {
    console.error('Admin fetch customers failed:', err);
    res.status(500).json({ error: 'Failed to load customers.' });
  }
});

adminRouter.patch('/admin/customers/:uid/status', async (req: AuthRequest, res: Response) => {
  try {
    const uid = String(req.params.uid || '').trim();
    const status = req.body?.status === 'suspended' ? 'suspended' : 'active';
    const found = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (found.length === 0) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    if (found[0].id === req.authUser!.dbId && status === 'suspended') {
      res.status(400).json({ error: 'Administrators cannot suspend their own active account.' });
      return;
    }

    const [updated] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, found[0].id))
      .returning();

    if (status === 'suspended') {
      await db
        .update(userSessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(userSessions.userId, found[0].id), isNull(userSessions.revokedAt)));
    }

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: status === 'suspended' ? 'suspend_customer' : 'activate_customer',
      targetType: 'user',
      targetId: uid,
      details: { email: found[0].email },
      req,
    });

    res.json({ customer: mapUserRow(updated) });
  } catch (err) {
    console.error('Admin update customer status failed:', err);
    res.status(500).json({ error: 'Unable to update customer status.' });
  }
});

// Coupons Management
adminRouter.get('/admin/coupons', async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
    res.json({ coupons: rows.map(mapCouponRow) });
  } catch (err) {
    console.error('Admin coupons failed:', err);
    res.status(500).json({ error: 'Failed to load coupons.' });
  }
});

adminRouter.post('/admin/coupons', async (req: AuthRequest, res: Response) => {
  try {
    const code = String(req.body?.code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_\-]/g, '')
      .slice(0, 32);
    if (code.length < 3) {
      res.status(400).json({ error: 'Coupon code must be at least 3 characters.' });
      return;
    }
    const discountType = req.body?.discountType === 'fixed_mad' ? 'fixed_mad' : 'percentage';
    const discountValue = Math.max(1, Math.min(50000, Math.round(Number(req.body?.discountValue) || 10)));
    const minOrderMad = Math.max(0, Math.min(500000, Math.round(Number(req.body?.minOrderMad) || 0)));
    const active = req.body?.active !== false;
    const description = String(req.body?.description || `${code} Privilege`).slice(0, 240);

    const [row] = await db
      .insert(coupons)
      .values({ code, discountType, discountValue, minOrderMad, active, description })
      .onConflictDoUpdate({
        target: coupons.code,
        set: { discountType, discountValue, minOrderMad, active, description, updatedAt: new Date() },
      })
      .returning();

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'save_coupon',
      targetType: 'coupon',
      targetId: code,
      req,
    });
    res.status(201).json({ coupon: mapCouponRow(row) });
  } catch (err) {
    console.error('Save coupon failed:', err);
    res.status(500).json({ error: 'Unable to save coupon.' });
  }
});

adminRouter.delete('/admin/coupons/:code', async (req: AuthRequest, res: Response) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    await db.delete(coupons).where(eq(coupons.code, code));
    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'delete_coupon',
      targetType: 'coupon',
      targetId: code,
      req,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete coupon failed:', err);
    res.status(500).json({ error: 'Unable to delete coupon.' });
  }
});

// Reviews Moderation
adminRouter.get('/admin/reviews', async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        review: reviews,
        productExternalId: products.externalId,
        userUid: users.uid,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .innerJoin(users, eq(reviews.userId, users.id))
      .orderBy(desc(reviews.createdAt))
      .limit(150);

    res.json({
      reviews: rows.map((r) => mapReviewRow(r.review, r.productExternalId, r.userUid)),
    });
  } catch (err) {
    console.error('Admin fetch reviews failed:', err);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

adminRouter.patch('/admin/reviews/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    const status = req.body?.status === 'hidden' ? 'hidden' : 'approved';
    const [updated] = await db
      .update(reviews)
      .set({ status, updatedAt: new Date() })
      .where(eq(reviews.externalId, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }

    // Recompute product rating stats
    const approved = await db
      .select({ rating: reviews.rating })
      .from(reviews)
      .where(and(eq(reviews.productId, updated.productId), eq(reviews.status, 'approved')));
    const avg =
      approved.length > 0
        ? approved.reduce((sum, r) => sum + r.rating, 0) / approved.length
        : 5;

    await db
      .update(products)
      .set({
        ratingAvg: Number(avg.toFixed(2)),
        reviewCount: approved.length,
        updatedAt: new Date(),
      })
      .where(eq(products.id, updated.productId));

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'moderate_review',
      targetType: 'review',
      targetId: id,
      details: { status },
      req,
    });
    res.json({ ok: true, status });
  } catch (err) {
    console.error('Moderate review failed:', err);
    res.status(500).json({ error: 'Unable to update review status.' });
  }
});

// Configurable Shipping Methods Admin
adminRouter.get('/admin/shipping-methods', async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(shippingMethods).orderBy(asc(shippingMethods.sortOrder));
    res.json({ shippingMethods: rows });
  } catch (err) {
    console.error('Admin shipping methods failed:', err);
    res.status(500).json({ error: 'Failed to load shipping methods.' });
  }
});

adminRouter.put('/admin/shipping-methods/:code', async (req: AuthRequest, res: Response) => {
  try {
    const code = String(req.params.code || '').trim();
    const costMad = Math.max(0, Math.min(20000, Math.round(Number(req.body?.costMad ?? 65))));
    const freeThresholdMad =
      req.body?.freeThresholdMad !== undefined && req.body?.freeThresholdMad !== null
        ? Math.max(0, Math.round(Number(req.body.freeThresholdMad)))
        : null;
    const isActive = req.body?.isActive !== false;

    const [updated] = await db
      .update(shippingMethods)
      .set({
        costMad,
        freeThresholdMad,
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(shippingMethods.code, code))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Shipping method not found.' });
      return;
    }

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'update_shipping_method',
      targetType: 'shipping_method',
      targetId: code,
      details: { costMad, freeThresholdMad, isActive },
      req,
    });
    res.json({ shippingMethod: updated });
  } catch (err) {
    console.error('Admin shipping method update failed:', err);
    res.status(500).json({ error: 'Unable to update shipping method.' });
  }
});

// Website Settings
adminRouter.get('/admin/settings', async (_req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(websiteSettings);
    res.json({ settings: rows });
  } catch (err) {
    console.error('Fetch settings failed:', err);
    res.status(500).json({ error: 'Failed to load settings.' });
  }
});

adminRouter.put('/admin/settings', async (req: AuthRequest, res: Response) => {
  try {
    const key = typeof req.body?.settingKey === 'string' ? req.body.settingKey.trim().slice(0, 80) : '';
    const value = req.body?.value;
    if (!key || value === undefined) {
      res.status(400).json({ error: 'settingKey and value are required.' });
      return;
    }

    const [row] = await db
      .insert(websiteSettings)
      .values({
        settingKey: key,
        value,
        description: typeof req.body?.description === 'string' ? req.body.description.slice(0, 240) : '',
        updatedByEmail: req.authUser!.email,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: websiteSettings.settingKey,
        set: {
          value,
          updatedByEmail: req.authUser!.email,
          updatedAt: new Date(),
        },
      })
      .returning();

    await logAdminActivity({
      adminUserId: req.authUser!.dbId,
      adminEmail: req.authUser!.email,
      action: 'update_setting',
      targetType: 'website_setting',
      targetId: key,
      req,
    });
    res.json({ setting: row });
  } catch (err) {
    console.error('Update setting failed:', err);
    res.status(500).json({ error: 'Unable to save setting.' });
  }
});

// Activity Logs, Notifications, Inquiries, Newsletter Subscribers
adminRouter.get('/admin/logs', async (_req: AuthRequest, res: Response) => {
  try {
    const logs = await db
      .select()
      .from(adminActivityLogs)
      .orderBy(desc(adminActivityLogs.createdAt))
      .limit(100);
    res.json({ logs });
  } catch (err) {
    console.error('Fetch admin logs failed:', err);
    res.status(500).json({ error: 'Failed to load activity logs.' });
  }
});

adminRouter.get('/admin/notifications', async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.audience, 'admin'))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
    res.json({ notifications: rows });
  } catch (err) {
    console.error('Fetch admin notifications failed:', err);
    res.status(500).json({ error: 'Failed to load admin notifications.' });
  }
});

adminRouter.get('/admin/inquiries', async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(conciergeInquiries)
      .orderBy(desc(conciergeInquiries.createdAt))
      .limit(100);
    res.json({ inquiries: rows });
  } catch (err) {
    console.error('Fetch inquiries failed:', err);
    res.status(500).json({ error: 'Failed to load inquiries.' });
  }
});

adminRouter.get('/admin/newsletter', async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(newsletterSubscribers)
      .orderBy(desc(newsletterSubscribers.createdAt))
      .limit(200);
    res.json({ subscribers: rows });
  } catch (err) {
    console.error('Fetch newsletter subscribers failed:', err);
    res.status(500).json({ error: 'Failed to load newsletter subscribers.' });
  }
});
