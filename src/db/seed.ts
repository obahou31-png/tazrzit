import { count, eq } from 'drizzle-orm';
import {
  CURATED_CATALOG_PRODUCTS,
  CURATED_CATEGORIES,
  CURATED_COLLECTIONS,
  CURATED_COUPONS,
} from '../data/catalogSeed.ts';
import { MOROCCAN_CITIES } from '../data/marketplaceTranslations.ts';
import { db } from './index.ts';
import {
  categories,
  collections,
  coupons,
  inventory,
  product3dModels,
  productImages,
  productVariants,
  productVideos,
  products,
  shippingMethods,
  websiteSettings,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function runCuratedSeed(forceUpsert = false, updatedBy = 'system'): Promise<void> {
  // 1. Seed Categories
  const categoryMap = new Map<string, number>();
  for (const cat of CURATED_CATEGORIES) {
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);

    if (existing.length > 0 && !forceUpsert) {
      categoryMap.set(cat.slug, existing[0].id);
    } else {
      const res = await db
        .insert(categories)
        .values({
          externalId: cat.id,
          slug: cat.slug,
          nameEn: cat.name.en,
          nameFr: cat.name.fr,
          nameAr: cat.name.ar,
          descriptionEn: cat.description.en,
          descriptionFr: cat.description.fr,
          descriptionAr: cat.description.ar,
          imagePath: cat.imagePath,
          sortOrder: cat.sortOrder,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: categories.slug,
          set: {
            nameEn: cat.name.en,
            nameFr: cat.name.fr,
            nameAr: cat.name.ar,
            descriptionEn: cat.description.en,
            descriptionFr: cat.description.fr,
            descriptionAr: cat.description.ar,
            imagePath: cat.imagePath,
            sortOrder: cat.sortOrder,
            updatedAt: new Date(),
          },
        })
        .returning({ id: categories.id });
      categoryMap.set(cat.slug, res[0].id);
    }
  }

  // 2. Seed Collections
  const collectionMap = new Map<string, number>();
  for (const col of CURATED_COLLECTIONS) {
    const existing = await db
      .select({ id: collections.id })
      .from(collections)
      .where(eq(collections.slug, col.slug))
      .limit(1);

    if (existing.length > 0 && !forceUpsert) {
      collectionMap.set(col.slug, existing[0].id);
    } else {
      const res = await db
        .insert(collections)
        .values({
          externalId: col.id,
          slug: col.slug,
          region: col.region,
          nameEn: col.name.en,
          nameFr: col.name.fr,
          nameAr: col.name.ar,
          descriptionEn: col.description.en,
          descriptionFr: col.description.fr,
          descriptionAr: col.description.ar,
          imagePath: col.imagePath,
          sortOrder: col.sortOrder,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: collections.slug,
          set: {
            region: col.region,
            nameEn: col.name.en,
            nameFr: col.name.fr,
            nameAr: col.name.ar,
            descriptionEn: col.description.en,
            descriptionFr: col.description.fr,
            descriptionAr: col.description.ar,
            imagePath: col.imagePath,
            sortOrder: col.sortOrder,
            updatedAt: new Date(),
          },
        })
        .returning({ id: collections.id });
      collectionMap.set(col.slug, res[0].id);
    }
  }

  // 3. Seed Coupons
  for (const coupon of CURATED_COUPONS) {
    await db
      .insert(coupons)
      .values({
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderMad: coupon.minOrderMad,
        active: coupon.active,
        description: coupon.description,
      })
      .onConflictDoNothing({ target: coupons.code });
  }

  // 4. Seed Configurable Shipping Methods
  const defaultShipping = [
    {
      code: 'standard_morocco',
      carrierName: 'Amana Morocco',
      nameEn: 'Amana / Courier Morocco (2–3 Days)',
      nameFr: 'Amana / Messagerie Maroc (2–3 jours)',
      nameAr: 'أمانة / التوصيل بالمغرب (2–3 أيام)',
      etaEn: '2–3 Business Days',
      etaFr: '2–3 Jours Ouvrés',
      etaAr: '2–3 أيام عمل',
      costMad: 65,
      freeThresholdMad: 3000,
      supportedCities: MOROCCAN_CITIES.filter((c) => !c.startsWith('International')),
      sortOrder: 1,
    },
    {
      code: 'express_casablanca_rabat',
      carrierName: 'TAZRZIT Concierge Courier',
      nameEn: 'Casablanca / Rabat White-Glove (24h)',
      nameFr: 'Casablanca / Rabat Coursier Privé (24h)',
      nameAr: 'توصيل سريع الدار البيضاء والرباط (24 ساعة)',
      etaEn: '24 Hours',
      etaFr: '24 Heures',
      etaAr: '24 ساعة',
      costMad: 120,
      freeThresholdMad: null,
      supportedCities: ['Casablanca', 'Rabat'],
      sortOrder: 2,
    },
    {
      code: 'international_dhl',
      carrierName: 'DHL Express',
      nameEn: 'DHL Express Insured Worldwide',
      nameFr: 'DHL Express International Assuré',
      nameAr: 'شحن دولي مؤمّن DHL Express',
      etaEn: '4–7 Business Days',
      etaFr: '4–7 Jours Ouvrés',
      etaAr: '4–7 أيام عمل',
      costMad: 450,
      freeThresholdMad: null,
      supportedCities: MOROCCAN_CITIES,
      sortOrder: 3,
    },
  ];

  for (const sm of defaultShipping) {
    await db
      .insert(shippingMethods)
      .values({
        code: sm.code,
        carrierName: sm.carrierName,
        nameEn: sm.nameEn,
        nameFr: sm.nameFr,
        nameAr: sm.nameAr,
        etaEn: sm.etaEn,
        etaFr: sm.etaFr,
        etaAr: sm.etaAr,
        costMad: sm.costMad,
        freeThresholdMad: sm.freeThresholdMad,
        supportedCities: sm.supportedCities,
        isActive: true,
        sortOrder: sm.sortOrder,
      })
      .onConflictDoNothing({ target: shippingMethods.code });
  }

  // 5. Seed Website Settings
  const defaultSettings: Array<{ key: string; value: unknown; description: string }> = [
    {
      key: 'store_profile',
      value: {
        brandName: 'TAZRZIT',
        tagline: 'Luxury Moroccan Amazigh Jewelry Marketplace',
        currency: 'MAD',
        supportEmail: 'concierge@tazrzit.ma',
        whatsappNumber: '212528860000',
        workshopCity: 'Tiznit, Morocco',
      },
      description: 'Core marketplace brand profile and contact metadata',
    },
    {
      key: 'shipping_policy',
      value: {
        freeMoroccoThresholdMad: 3000,
        moroccanCities: MOROCCAN_CITIES,
      },
      description: 'Free Moroccan shipping threshold and supported cities',
    },
  ];

  for (const setting of defaultSettings) {
    await db
      .insert(websiteSettings)
      .values({
        settingKey: setting.key,
        value: setting.value,
        description: setting.description,
        updatedByEmail: updatedBy,
      })
      .onConflictDoNothing({ target: websiteSettings.settingKey });
  }

  // 6. Seed Curated Catalog Products + Related Media & Inventory
  for (const prod of CURATED_CATALOG_PRODUCTS) {
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.externalId, prod.id))
      .limit(1);

    if (existing.length > 0 && !forceUpsert) {
      continue;
    }

    const catId = categoryMap.get(prod.categorySlug) ?? null;
    const colId = collectionMap.get(prod.collectionSlug) ?? null;
    const validSalePrice =
      typeof prod.salePriceMad === 'number' &&
      prod.salePriceMad > 0 &&
      prod.salePriceMad < prod.priceMad
        ? prod.salePriceMad
        : null;

    const upserted = await db
      .insert(products)
      .values({
        externalId: prod.id,
        sku: prod.sku,
        slug: prod.slug,
        categoryId: catId,
        collectionId: colId,
        categorySlug: prod.categorySlug,
        collectionSlug: prod.collectionSlug,
        sizingCategory: prod.sizingCategory,
        titleEn: prod.title.en,
        titleFr: prod.title.fr,
        titleAr: prod.title.ar,
        subtitleEn: prod.subtitle.en,
        subtitleFr: prod.subtitle.fr,
        subtitleAr: prod.subtitle.ar,
        descriptionEn: prod.description.en,
        descriptionFr: prod.description.fr,
        descriptionAr: prod.description.ar,
        materialsEn: prod.silverPurity.en,
        materialsFr: prod.silverPurity.fr,
        materialsAr: prod.silverPurity.ar,
        dimensionsEn: prod.dimensionsSummary.en,
        dimensionsFr: prod.dimensionsSummary.fr,
        dimensionsAr: prod.dimensionsSummary.ar,
        originEn: prod.origin.en,
        originFr: prod.origin.fr,
        originAr: prod.origin.ar,
        craftsmanshipNoteEn: prod.craftsmanshipNote.en,
        craftsmanshipNoteFr: prod.craftsmanshipNote.fr,
        craftsmanshipNoteAr: prod.craftsmanshipNote.ar,
        priceMad: prod.priceMad,
        salePriceMad: validSalePrice,
        weightGrams: prod.weightGrams,
        status: 'published',
        featured: prod.featured,
        bestSeller: prod.bestSeller,
        newArrival: prod.newArrival,
        defaultWideBand: prod.defaultWideBand,
        ratingAvg: prod.ratingAvg,
        reviewCount: prod.reviewCount,
        tags: prod.tags,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
      })
      .onConflictDoUpdate({
        target: products.externalId,
        set: {
          categoryId: catId,
          collectionId: colId,
          categorySlug: prod.categorySlug,
          collectionSlug: prod.collectionSlug,
          titleEn: prod.title.en,
          titleFr: prod.title.fr,
          titleAr: prod.title.ar,
          subtitleEn: prod.subtitle.en,
          subtitleFr: prod.subtitle.fr,
          subtitleAr: prod.subtitle.ar,
          descriptionEn: prod.description.en,
          descriptionFr: prod.description.fr,
          descriptionAr: prod.description.ar,
          priceMad: prod.priceMad,
          salePriceMad: validSalePrice,
          updatedAt: new Date(),
        },
      })
      .returning({ id: products.id });

    const productId = upserted[0].id;

    // Inventory
    await db
      .insert(inventory)
      .values({
        productId,
        stockQuantity: prod.stockQuantity,
        reservedQuantity: 0,
        lowStockThreshold: 3,
        inStock: prod.inStock && prod.stockQuantity > 0,
      })
      .onConflictDoNothing({ target: inventory.productId });

    // Images (reset cleanly if forceUpsert or newly inserted)
    const existingImages = await db
      .select({ id: productImages.id })
      .from(productImages)
      .where(eq(productImages.productId, productId));
    if (existingImages.length === 0 || forceUpsert) {
      if (existingImages.length > 0) {
        await db.delete(productImages).where(eq(productImages.productId, productId));
      }
      if (prod.images.length > 0) {
        await db.insert(productImages).values(
          prod.images.map((url, idx) => ({
            productId,
            url,
            altText: prod.title.en,
            isPrimary: idx === 0,
            sortOrder: idx,
          }))
        );
      }
    }

    // Video
    if (prod.videoUrl && prod.videoUrl.trim()) {
      const existingVid = await db
        .select({ id: productVideos.id })
        .from(productVideos)
        .where(eq(productVideos.productId, productId));
      if (existingVid.length === 0) {
        await db.insert(productVideos).values({
          productId,
          url: prod.videoUrl.trim(),
          title: prod.title.en,
          mimeType: prod.videoUrl.endsWith('.webm') ? 'video/webm' : 'video/mp4',
          isPrimary: true,
        });
      }
    }

    // 3D Model
    if (prod.model3dUrl && prod.model3dUrl.trim()) {
      const existing3d = await db
        .select({ id: product3dModels.id })
        .from(product3dModels)
        .where(eq(product3dModels.productId, productId));
      if (existing3d.length === 0) {
        await db.insert(product3dModels).values({
          productId,
          url: prod.model3dUrl.trim(),
          format: prod.model3dUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
          mimeType: prod.model3dUrl.toLowerCase().endsWith('.gltf')
            ? 'model/gltf+json'
            : 'model/gltf-binary',
          isPrimary: true,
        });
      }
    }

    // Variants
    const existingVars = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.productId, productId));
    if (existingVars.length === 0 && prod.variants.length > 0) {
      await db.insert(productVariants).values(
        prod.variants.map((name, idx) => ({
          productId,
          name,
          stockQuantity: prod.stockQuantity,
          isDefault: idx === 0,
        }))
      );
    }
  }
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [{ total }] = await db.select({ total: count() }).from(products);
        if (total === 0) {
          await runCuratedSeed(false, 'system_bootstrap');
        } else {
          // Ensure shipping methods and settings exist even if products were partially seeded
          const [{ shipTotal }] = await db
            .select({ shipTotal: count() })
            .from(shippingMethods);
          if (shipTotal === 0) {
            await runCuratedSeed(false, 'system_bootstrap');
          }
        }
      } catch (err) {
        seedPromise = null;
        console.error('Lazy catalog seed failed:', err);
        throw new Error('Database initialization failed. Please try again later.', { cause: err });
      }
    })();
  }
  return seedPromise;
}
