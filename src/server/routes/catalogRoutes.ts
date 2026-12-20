import { and, asc, desc, eq, inArray, or } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import { db } from '../../db/index.ts';
import { ensureDatabaseSeeded } from '../../db/seed.ts';
import {
  categories,
  collections,
  inventory,
  product3dModels,
  productImages,
  productVariants,
  productVideos,
  products,
  reviews,
  shippingMethods,
  users,
} from '../../db/schema.ts';
import {
  mapCategoryRow,
  mapCollectionRow,
  mapProductRowToMarketplace,
  mapReviewRow,
  type ProductDbBundle,
} from '../mappers.ts';
import { type AuthRequest, requireVerifiedUser } from '../middleware.ts';
import { createRateLimiter } from '../security.ts';

export const catalogRouter = Router();

const reviewLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  keyPrefix: 'review',
});

export async function loadProductBundles(productRows: Array<typeof products.$inferSelect>) {
  if (productRows.length === 0) return [];
  const productIds = productRows.map((p) => p.id);

  const [imgRows, vidRows, modRows, varRows, invRows] = await Promise.all([
    db.select().from(productImages).where(inArray(productImages.productId, productIds)),
    db.select().from(productVideos).where(inArray(productVideos.productId, productIds)),
    db.select().from(product3dModels).where(inArray(product3dModels.productId, productIds)),
    db.select().from(productVariants).where(inArray(productVariants.productId, productIds)),
    db.select().from(inventory).where(inArray(inventory.productId, productIds)),
  ]);

  const byId = <T extends { productId: number }>(rows: T[]) => {
    const map = new Map<number, T[]>();
    for (const r of rows) {
      const arr = map.get(r.productId) || [];
      arr.push(r);
      map.set(r.productId, arr);
    }
    return map;
  };

  const imgMap = byId(imgRows);
  const vidMap = byId(vidRows);
  const modMap = byId(modRows);
  const varMap = byId(varRows);
  const invMap = new Map(invRows.map((r) => [r.productId, r]));

  return productRows.map((product) => {
    const bundle: ProductDbBundle = {
      product,
      images: imgMap.get(product.id) || [],
      videos: vidMap.get(product.id) || [],
      models3d: modMap.get(product.id) || [],
      variants: varMap.get(product.id) || [],
      inventory: invMap.get(product.id) || null,
    };
    return mapProductRowToMarketplace(bundle);
  });
}

// GET /api/catalog (combined catalog hydration for storefront)
catalogRouter.get('/catalog', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();

    const [prodRows, catRows, colRows, shipRows] = await Promise.all([
      db.select().from(products).where(eq(products.status, 'published')).orderBy(asc(products.id)),
      db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder)),
      db.select().from(collections).where(eq(collections.isActive, true)).orderBy(asc(collections.sortOrder)),
      db.select().from(shippingMethods).where(eq(shippingMethods.isActive, true)).orderBy(asc(shippingMethods.sortOrder)),
    ]);

    const mappedProducts = await loadProductBundles(prodRows);

    res.json({
      products: mappedProducts,
      categories: catRows.map(mapCategoryRow),
      collections: colRows.map(mapCollectionRow),
      shippingMethods: shipRows,
      source: 'postgresql',
    });
  } catch (err) {
    console.error('Failed to fetch catalog:', err);
    res.status(500).json({ error: 'Unable to load jewelry catalog right now.' });
  }
});

// GET /api/categories
catalogRouter.get('/categories', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder));
    res.json({ categories: rows.map(mapCategoryRow) });
  } catch (err) {
    console.error('Fetch categories error:', err);
    res.status(500).json({ error: 'Failed to load categories.' });
  }
});

// GET /api/collections
catalogRouter.get('/collections', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db
      .select()
      .from(collections)
      .where(eq(collections.isActive, true))
      .orderBy(asc(collections.sortOrder));
    res.json({ collections: rows.map(mapCollectionRow) });
  } catch (err) {
    console.error('Fetch collections error:', err);
    res.status(500).json({ error: 'Failed to load collections.' });
  }
});

// GET /api/products (with full search, filtering, sorting, and pagination)
catalogRouter.get('/products', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || 0);
    const inStockOnly = req.query.inStock === 'true';
    const featuredOnly = req.query.featured === 'true';
    const bestSellerOnly = req.query.bestSeller === 'true';
    const newArrivalOnly = req.query.newArrival === 'true';
    const has3dOnly = req.query.has3d === 'true';
    const hasVideoOnly = req.query.hasVideo === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.max(1, Math.min(100, Number(req.query.limit || 48)));

    const rows = await db
      .select()
      .from(products)
      .where(eq(products.status, 'published'))
      .orderBy(asc(products.id));

    let items = await loadProductBundles(rows);

    if (category && category !== 'all') {
      items = items.filter((p) => p.categorySlug === category);
    }
    if (collection && collection !== 'all') {
      items = items.filter((p) => p.collectionSlug === collection);
    }
    if (inStockOnly) {
      items = items.filter((p) => p.inStock && p.stockQuantity > 0);
    }
    if (featuredOnly) items = items.filter((p) => p.featured);
    if (bestSellerOnly) items = items.filter((p) => p.bestSeller);
    if (newArrivalOnly) items = items.filter((p) => p.newArrival);
    if (has3dOnly) items = items.filter((p) => Boolean(p.model3dUrl?.trim()));
    if (hasVideoOnly) items = items.filter((p) => Boolean(p.videoUrl?.trim()));

    if (minPrice > 0) {
      items = items.filter((p) => (p.salePriceMad ?? p.priceMad) >= minPrice);
    }
    if (maxPrice > 0) {
      items = items.filter((p) => (p.salePriceMad ?? p.priceMad) <= maxPrice);
    }

    if (q) {
      items = items.filter((p) => {
        const haystack = [
          p.sku,
          p.slug,
          p.title.en,
          p.title.fr,
          p.title.ar,
          p.title.zgh,
          p.subtitle.en,
          p.subtitle.fr,
          p.subtitle.ar,
          p.subtitle.zgh,
          p.description.en,
          p.silverPurity.en,
          ...p.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    items.sort((a, b) => {
      const priceA = a.salePriceMad ?? a.priceMad;
      const priceB = b.salePriceMad ?? b.priceMad;
      switch (sort) {
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        case 'rating_desc':
          return b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount;
        case 'newest':
          return Number(b.newArrival) - Number(a.newArrival);
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || Number(b.bestSeller) - Number(a.bestSeller);
      }
    });

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paginated = items.slice(offset, offset + limit);

    res.json({
      products: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    console.error('Products list failed:', err);
    res.status(500).json({ error: 'Unable to query products.' });
  }
});

// GET /api/products/:idOrSlug
catalogRouter.get('/products/:idOrSlug', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const param = String(req.params.idOrSlug || '').trim();
    const found = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, 'published'),
          or(eq(products.externalId, param), eq(products.slug, param))
        )
      )
      .limit(1);

    if (found.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const [mapped] = await loadProductBundles(found);
    const productDbId = found[0].id;

    const revRows = await db
      .select({
        review: reviews,
        userUid: users.uid,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(and(eq(reviews.productId, productDbId), eq(reviews.status, 'approved')))
      .orderBy(desc(reviews.createdAt))
      .limit(50);

    const relatedRows = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, 'published'),
          or(
            eq(products.categorySlug, found[0].categorySlug),
            eq(products.collectionSlug, found[0].collectionSlug)
          )
        )
      )
      .limit(6);

    const relatedBundles = (await loadProductBundles(relatedRows.filter((r) => r.id !== productDbId))).slice(0, 3);

    res.json({
      product: mapped,
      reviews: revRows.map((r) => mapReviewRow(r.review, found[0].externalId, r.userUid)),
      relatedProducts: relatedBundles,
    });
  } catch (err) {
    console.error('Product details failed:', err);
    res.status(500).json({ error: 'Failed to load product details.' });
  }
});

// GET /api/products/:idOrSlug/reviews
catalogRouter.get('/products/:idOrSlug/reviews', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const param = String(req.params.idOrSlug || '').trim();
    const found = await db
      .select({ id: products.id, externalId: products.externalId })
      .from(products)
      .where(or(eq(products.externalId, param), eq(products.slug, param)))
      .limit(1);

    if (found.length === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const revRows = await db
      .select({
        review: reviews,
        userUid: users.uid,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(and(eq(reviews.productId, found[0].id), eq(reviews.status, 'approved')))
      .orderBy(desc(reviews.createdAt))
      .limit(50);

    res.json({
      reviews: revRows.map((r) => mapReviewRow(r.review, found[0].externalId, r.userUid)),
    });
  } catch (err) {
    console.error('Fetch reviews failed:', err);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

// POST /api/products/:idOrSlug/reviews
catalogRouter.post(
  '/products/:idOrSlug/reviews',
  reviewLimiter,
  requireVerifiedUser,
  async (req: AuthRequest, res: Response) => {
    try {
      await ensureDatabaseSeeded();
      const param = String(req.params.idOrSlug || '').trim();
      const found = await db
        .select({ id: products.id, externalId: products.externalId })
        .from(products)
        .where(or(eq(products.externalId, param), eq(products.slug, param)))
        .limit(1);

      if (found.length === 0) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const rating = Math.round(Number(req.body?.rating));
      const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 160) : '';
      const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 1500) : '';
      const authorName =
        (typeof req.body?.authorName === 'string' ? req.body.authorName.trim().slice(0, 100) : '') ||
        req.authUser!.fullName ||
        req.authUser!.email.split('@')[0] ||
        'Collector';

      if (!Number.isFinite(rating) || rating < 1 || rating > 5 || comment.length < 3) {
        res.status(400).json({ error: 'Please provide a valid rating (1-5) and comment.' });
        return;
      }

      const externalId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const created = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(reviews)
          .values({
            externalId,
            productId: found[0].id,
            userId: req.authUser!.dbId,
            authorName,
            rating,
            title: title || 'Verified Collector Review',
            comment,
            status: 'approved',
          })
          .returning();

        const approved = await tx
          .select({ rating: reviews.rating })
          .from(reviews)
          .where(and(eq(reviews.productId, found[0].id), eq(reviews.status, 'approved')));

        if (approved.length > 0) {
          const avg =
            approved.reduce((sum, r) => sum + r.rating, 0) / approved.length;
          await tx
            .update(products)
            .set({
              ratingAvg: Number(avg.toFixed(2)),
              reviewCount: approved.length,
              updatedAt: new Date(),
            })
            .where(eq(products.id, found[0].id));
        }

        return inserted;
      });

      res.status(201).json({
        review: mapReviewRow(created, found[0].externalId, req.authUser!.uid),
      });
    } catch (err) {
      console.error('Submit review failed:', err);
      res.status(500).json({ error: 'Unable to submit review.' });
    }
  }
);
