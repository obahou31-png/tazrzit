import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { db } from './src/db/index.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { conciergeInquiries, newsletterSubscribers, websiteSettings } from './src/db/schema.ts';
import { attachAuthOptional, createNotification, requireAdmin, type AuthRequest } from './src/server/middleware.ts';
import { authRouter } from './src/server/routes/authRoutes.ts';
import { catalogRouter } from './src/server/routes/catalogRoutes.ts';
import { cartRouter } from './src/server/routes/cartRoutes.ts';
import { orderRouter } from './src/server/routes/orderRoutes.ts';
import { adminRouter, handleAdminUpload, UPLOAD_DIR } from './src/server/routes/adminRoutes.ts';
import {
  createRateLimiter,
  isValidEmail,
  securityHeadersMiddleware,
  strictCorsMiddleware,
} from './src/server/security.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();

const inquiryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  keyPrefix: 'inquiry',
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(securityHeadersMiddleware);
  app.use(strictCorsMiddleware);
  app.use(express.json({ limit: '1mb' }));

  // Serve uploaded real images, videos, and GLB/GLTF 3D models securely
  app.use(
    '/uploads',
    (req, res, next) => {
      const cleanName = path.basename(req.path);
      const resolved = path.resolve(UPLOAD_DIR, cleanName);
      if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(403).end();
        return;
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (cleanName.endsWith('.glb')) {
        res.setHeader('Content-Type', 'model/gltf-binary');
      } else if (cleanName.endsWith('.gltf')) {
        res.setHeader('Content-Type', 'model/gltf+json');
      }
      next();
    },
    express.static(UPLOAD_DIR, { maxAge: '1d' })
  );

  // Health & Public Store Settings
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, brand: 'TAZRZIT', database: 'postgresql' });
  });

  app.get('/api/settings/public', async (_req: Request, res: Response) => {
    try {
      await ensureDatabaseSeeded();
      const rows = await db.select().from(websiteSettings);
      const map = Object.fromEntries(rows.map((r) => [r.settingKey, r.value]));
      res.json({ settings: map });
    } catch (err) {
      console.error('Public settings fetch failed:', err);
      res.status(500).json({ error: 'Unable to load store settings.' });
    }
  });

  // Backwards-compatible Admin Media Upload alias
  app.post('/api/uploads', requireAdmin, handleAdminUpload);

  // Modular API Routers
  app.use('/api', authRouter);
  app.use('/api', catalogRouter);
  app.use('/api', cartRouter);
  app.use('/api', orderRouter);
  app.use('/api', adminRouter);

  // Public Concierge Inquiry submission (persisted to PostgreSQL + notifies Admin)
  app.post('/api/inquiries', inquiryLimiter, attachAuthOptional, async (req: AuthRequest, res: Response) => {
    const { name, contact, topic, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      typeof contact !== 'string' ||
      typeof topic !== 'string' ||
      typeof message !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid inquiry payload.' });
      return;
    }
    const cleanName = name.trim().slice(0, 120);
    const cleanContact = contact.trim().slice(0, 160);
    const cleanTopic = topic.trim().slice(0, 160);
    const cleanMessage = message.trim().slice(0, 2000);
    if (cleanName.length < 2 || cleanContact.length < 4 || cleanMessage.length < 4) {
      res.status(400).json({ error: 'Please complete all required fields.' });
      return;
    }

    try {
      const [inserted] = await db
        .insert(conciergeInquiries)
        .values({
          userId: req.authUser?.dbId ?? null,
          name: cleanName,
          contact: cleanContact,
          topic: cleanTopic,
          message: cleanMessage,
          status: 'new',
        })
        .returning();

      await createNotification({
        userId: null,
        audience: 'admin',
        type: 'inquiry',
        title: `New Concierge Inquiry: ${cleanTopic}`,
        message: `${cleanName} (${cleanContact}): ${cleanMessage.slice(0, 120)}`,
        metadata: { inquiryId: inserted.id },
      });

      res.status(201).json({ ok: true, inquiryId: inserted.id });
    } catch (err) {
      console.error('Save concierge inquiry failed:', err);
      res.status(500).json({ error: 'Unable to send concierge inquiry right now.' });
    }
  });

  // Public Newsletter Subscription (persisted to PostgreSQL)
  app.post('/api/newsletter', inquiryLimiter, async (req: Request, res: Response) => {
    const { email, locale } = req.body ?? {};
    if (typeof email !== 'string' || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanLocale =
      locale === 'fr' || locale === 'ar' || locale === 'zgh' ? locale : 'en';

    try {
      await db
        .insert(newsletterSubscribers)
        .values({
          email: cleanEmail,
          locale: cleanLocale,
          status: 'subscribed',
        })
        .onConflictDoUpdate({
          target: newsletterSubscribers.email,
          set: {
            locale: cleanLocale,
            status: 'subscribed',
            updatedAt: new Date(),
          },
        });

      res.status(201).json({ ok: true });
    } catch (err) {
      console.error('Save newsletter failed:', err);
      res.status(500).json({ error: 'Unable to subscribe right now.' });
    }
  });

  // API 404 JSON fallback (never return HTML for unknown /api routes)
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // SEO robots.txt & sitemap.xml
  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n`
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const paths = ['/', '/shop', '/home', '/categories', '/collections', '/about', '/contact'];
    const urls = paths
      .map(
        (p) =>
          `  <url>\n    <loc>${origin.replace(/\/$/, '')}${p}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TAZRZIT Luxury Marketplace listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TAZRZIT server:', err);
  process.exit(1);
});
