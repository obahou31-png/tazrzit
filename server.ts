import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import multer from 'multer';
import path from 'path';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const UPLOAD_DIR = path.resolve(ROOT_DIR, 'uploads');
const DATA_STORE_DIR = path.resolve(ROOT_DIR, 'data_store');
const CONFIG_PATH = path.resolve(ROOT_DIR, 'firebase-applet-config.json');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(DATA_STORE_DIR, { recursive: true });

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

let firebaseProjectId = '';
if (fs.existsSync(CONFIG_PATH)) {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (
      parsed.projectId &&
      parsed.projectId !== 'remixed-project-id' &&
      parsed.projectId.trim().length > 0
    ) {
      firebaseProjectId = parsed.projectId.trim();
    }
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
}

if (firebaseProjectId) {
  const adminApp = getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId });
  void adminApp;
}

const ADMIN_ALLOWLIST = new Set<string>(
  ['obahou31@gmail.com', ...(process.env.ADMIN_EMAILS || '').split(',')]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

interface AuthenticatedRequest extends Request {
  adminUser?: {
    uid: string;
    email: string;
  };
}

async function requireVerifiedAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!firebaseProjectId) {
    res.status(503).json({ error: 'Firebase project is not configured on the server.' });
    return;
  }

  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Missing Bearer authentication token.' });
    return;
  }

  try {
    const decoded = await getAuth().verifyIdToken(match[1]);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified) {
      res.status(403).json({ error: 'Verified email required for admin upload.' });
      return;
    }
    if (!email || !ADMIN_ALLOWLIST.has(email)) {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    req.adminUser = { uid: decoded.uid, email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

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
    fileSize: 45 * 1024 * 1024, // 45 MB cap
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

function appendBoundedJsonRecord(filePath: string, record: Record<string, unknown>, maxRecords = 500) {
  let records: Record<string, unknown>[] = [];
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (Array.isArray(parsed)) {
        records = parsed;
      }
    } catch {
      records = [];
    }
  }
  records.unshift(record);
  if (records.length > maxRecords) {
    records = records.slice(0, maxRecords);
  }
  fs.writeFileSync(filePath, JSON.stringify(records, null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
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

  // Health & Payment Gateway Configuration Check (never simulates fake payment confirmation)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, brand: 'TAZRZIT' });
  });

  app.get('/api/payments/config', (_req, res) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
    const cmiConfigured = Boolean(process.env.CMI_MERCHANT_ID && process.env.CMI_SECRET_KEY);
    res.json({
      codEnabled: true,
      wireEnabled: true,
      bankCardGatewayConfigured: stripeConfigured || cmiConfigured,
      gatewayProvider: stripeConfigured ? 'stripe' : cmiConfigured ? 'cmi_morocco' : null,
    });
  });

  // Admin Media Upload Endpoint (Images, Videos, GLB/GLTF 3D Models)
  app.post(
    '/api/uploads',
    requireVerifiedAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      upload.single('file')(req, res, (err) => {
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
        const mediaType =
          ext === '.glb' || ext === '.gltf'
            ? 'model3d'
            : ext === '.mp4' || ext === '.webm'
              ? 'video'
              : 'image';
        res.status(201).json({
          url: `/uploads/${req.file.filename}`,
          mediaType,
          sizeBytes: req.file.size,
          originalName: req.file.originalname,
        });
      });
    }
  );

  // Public Concierge Inquiry submission
  app.post('/api/inquiries', (req, res) => {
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

    appendBoundedJsonRecord(path.join(DATA_STORE_DIR, 'inquiries.json'), {
      id: `inq_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      name: cleanName,
      contact: cleanContact,
      topic: cleanTopic,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true });
  });

  // Public Newsletter Subscription
  app.post('/api/newsletter', (req, res) => {
    const { email, locale } = req.body ?? {};
    if (typeof email !== 'string') {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    appendBoundedJsonRecord(path.join(DATA_STORE_DIR, 'newsletter.json'), {
      email: cleanEmail,
      locale: locale === 'fr' || locale === 'ar' ? locale : 'en',
      subscribedAt: new Date().toISOString(),
    });
    res.status(201).json({ ok: true });
  });

  // SEO robots.txt & sitemap.xml
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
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
