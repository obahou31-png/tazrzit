import { and, eq, inArray } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import { db } from '../../db/index.ts';
import { resolveProductZgh } from '../../data/tamazightCatalog.ts';
import { ensureDatabaseSeeded } from '../../db/seed.ts';
import {
  cartItems,
  coupons,
  inventory,
  productImages,
  products,
  shoppingCarts,
} from '../../db/schema.ts';
import { mapCouponRow } from '../mappers.ts';
import { type AuthRequest, attachAuthOptional, requireAuth } from '../middleware.ts';
import { generateOpaqueToken } from '../security.ts';

export const cartRouter = Router();

function extractCartToken(req: Request): string {
  const headerToken = req.headers['x-cart-token'];
  if (typeof headerToken === 'string' && /^[a-zA-Z0-9_\-]{8,96}$/.test(headerToken.trim())) {
    return headerToken.trim();
  }
  const queryToken = req.query.cartToken;
  if (typeof queryToken === 'string' && /^[a-zA-Z0-9_\-]{8,96}$/.test(queryToken.trim())) {
    return queryToken.trim();
  }
  return '';
}

async function resolveOrCreateActiveCart(req: AuthRequest, createIfMissing = true) {
  const headerToken = extractCartToken(req);

  if (req.authUser) {
    const existingUserCart = await db
      .select()
      .from(shoppingCarts)
      .where(
        and(eq(shoppingCarts.userId, req.authUser.dbId), eq(shoppingCarts.status, 'active'))
      )
      .limit(1);

    if (existingUserCart.length > 0) {
      return existingUserCart[0];
    }

    if (headerToken) {
      const guestCart = await db
        .select()
        .from(shoppingCarts)
        .where(and(eq(shoppingCarts.cartToken, headerToken), eq(shoppingCarts.status, 'active')))
        .limit(1);

      if (guestCart.length > 0 && !guestCart[0].userId) {
        const [claimed] = await db
          .update(shoppingCarts)
          .set({ userId: req.authUser.dbId, updatedAt: new Date() })
          .where(eq(shoppingCarts.id, guestCart[0].id))
          .returning();
        return claimed;
      }
    }

    if (!createIfMissing) return null;
    const [created] = await db
      .insert(shoppingCarts)
      .values({
        cartToken: headerToken || `cart_${generateOpaqueToken(12)}`,
        userId: req.authUser.dbId,
        status: 'active',
      })
      .returning();
    return created;
  }

  if (headerToken) {
    const existingGuest = await db
      .select()
      .from(shoppingCarts)
      .where(and(eq(shoppingCarts.cartToken, headerToken), eq(shoppingCarts.status, 'active')))
      .limit(1);
    if (existingGuest.length > 0) return existingGuest[0];
  }

  if (!createIfMissing) return null;
  const newToken = headerToken || `cart_${generateOpaqueToken(12)}`;
  const [createdGuest] = await db
    .insert(shoppingCarts)
    .values({
      cartToken: newToken,
      userId: null,
      status: 'active',
    })
    .returning();
  return createdGuest;
}

export async function validateCouponOnServer(rawCode: string, subtotalMad: number) {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
  if (code.length < 3 || code.length > 32) {
    return { coupon: null, discountMad: 0, error: 'Invalid coupon format.' };
  }
  const rows = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
  if (rows.length === 0 || !rows[0].active) {
    return { coupon: null, discountMad: 0, error: 'Coupon code is invalid or inactive.' };
  }
  const c = rows[0];
  const now = new Date();
  if (c.startsAt && now < c.startsAt) {
    return { coupon: null, discountMad: 0, error: 'Coupon is not active yet.' };
  }
  if (c.expiresAt && now > c.expiresAt) {
    return { coupon: null, discountMad: 0, error: 'Coupon has expired.' };
  }
  if (typeof c.maxUses === 'number' && c.usedCount >= c.maxUses) {
    return { coupon: null, discountMad: 0, error: 'Coupon redemption limit reached.' };
  }
  if (subtotalMad < c.minOrderMad) {
    return {
      coupon: mapCouponRow(c),
      discountMad: 0,
      error: `Minimum order ${c.minOrderMad} MAD required for this coupon.`,
    };
  }
  const discountMad =
    c.discountType === 'fixed_mad'
      ? Math.min(subtotalMad, c.discountValue)
      : Math.round((subtotalMad * c.discountValue) / 100);

  return { coupon: mapCouponRow(c), discountMad, error: null };
}

async function buildCartResponse(cart: typeof shoppingCarts.$inferSelect) {
  const rows = await db
    .select({
      item: cartItems,
      product: products,
      inv: inventory,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .leftJoin(inventory, eq(inventory.productId, products.id))
    .where(eq(cartItems.cartId, cart.id));

  const productIds = rows.map((r) => r.product.id);
  const imgs =
    productIds.length > 0
      ? await db.select().from(productImages).where(inArray(productImages.productId, productIds))
      : [];
  const primaryImageMap = new Map<number, string>();
  for (const img of imgs) {
    if (!primaryImageMap.has(img.productId) || img.isPrimary) {
      primaryImageMap.set(img.productId, img.url);
    }
  }

  let subtotalMad = 0;
  const items = rows.map((r) => {
    const hasSale =
      typeof r.product.salePriceMad === 'number' &&
      r.product.salePriceMad > 0 &&
      r.product.salePriceMad < r.product.priceMad;
    const unitPriceMad = hasSale ? r.product.salePriceMad! : r.product.priceMad;
    const lineTotalMad = unitPriceMad * r.item.quantity;
    subtotalMad += lineTotalMad;
    const availableStock = r.inv ? r.inv.stockQuantity : 0;

    return {
      itemId: r.item.id,
      productId: r.product.externalId,
      sku: r.product.sku,
      title: {
        en: r.product.titleEn,
        fr: r.product.titleFr,
        ar: r.product.titleAr,
        zgh: resolveProductZgh(r.product.externalId, {
          title: r.product.titleEn,
          subtitle: r.product.subtitleEn,
          description: r.product.descriptionEn,
          silverPurity: r.product.materialsEn,
          dimensionsSummary: r.product.dimensionsEn,
          origin: r.product.originEn,
          craftsmanshipNote: r.product.craftsmanshipNoteEn,
        }).title,
      },
      priceMad: unitPriceMad,
      originalPriceMad: r.product.priceMad,
      lineTotalMad,
      imagePath: primaryImageMap.get(r.product.id) || '',
      sizeSummary: r.item.sizeSummary,
      variant: r.item.variant,
      sizingCategory: r.product.sizingCategory,
      quantity: r.item.quantity,
      availableStock,
      inStock: r.product.status === 'published' && Boolean(r.inv?.inStock) && availableStock >= r.item.quantity,
    };
  });

  let discountMad = 0;
  let appliedCoupon = null;
  if (cart.couponCode) {
    const couponCheck = await validateCouponOnServer(cart.couponCode, subtotalMad);
    if (!couponCheck.error && couponCheck.coupon) {
      discountMad = couponCheck.discountMad;
      appliedCoupon = couponCheck.coupon;
    }
  }

  return {
    cartToken: cart.cartToken,
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotalMad,
    discountMad,
    coupon: appliedCoupon,
    totalAfterDiscountMad: Math.max(0, subtotalMad - discountMad),
  };
}

// POST /api/coupons/validate (public validation against PostgreSQL)
cartRouter.post('/coupons/validate', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const subtotalMad = Math.max(0, Number(req.body?.subtotalMad || 0));
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');

    if (code.length < 3 || code.length > 32) {
      res.status(400).json({ valid: false, error: 'Invalid coupon code format.' });
      return;
    }

    const rows = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
    if (rows.length === 0 || !rows[0].active) {
      res.status(404).json({ valid: false, error: 'Invalid or inactive coupon code.' });
      return;
    }

    const c = rows[0];
    if (subtotalMad > 0 && subtotalMad < c.minOrderMad) {
      res.json({
        valid: false,
        coupon: mapCouponRow(c),
        error: `Minimum order ${c.minOrderMad} MAD required.`,
      });
      return;
    }

    res.json({
      valid: true,
      coupon: mapCouponRow(c),
    });
  } catch (err) {
    console.error('Coupon validate error:', err);
    res.status(500).json({ error: 'Unable to validate coupon.' });
  }
});

// GET /api/cart
cartRouter.get('/cart', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const cart = await resolveOrCreateActiveCart(req, true);
    res.json(await buildCartResponse(cart!));
  } catch (err) {
    console.error('Fetch cart failed:', err);
    res.status(500).json({ error: 'Failed to load shopping cart.' });
  }
});

// POST /api/cart/items
cartRouter.post('/cart/items', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const productExternalId =
      typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
    const quantity = Math.max(1, Math.min(20, Math.floor(Number(req.body?.quantity || 1))));
    const variant =
      typeof req.body?.variant === 'string' ? req.body.variant.trim().slice(0, 80) : 'Standard';
    const sizeSummary =
      typeof req.body?.sizeSummary === 'string' ? req.body.sizeSummary.trim().slice(0, 120) : '';

    const foundProd = await db
      .select({
        product: products,
        inv: inventory,
      })
      .from(products)
      .leftJoin(inventory, eq(inventory.productId, products.id))
      .where(and(eq(products.externalId, productExternalId), eq(products.status, 'published')))
      .limit(1);

    if (foundProd.length === 0) {
      res.status(404).json({ error: 'Product not found or unavailable.' });
      return;
    }

    const stockQty = foundProd[0].inv ? foundProd[0].inv.stockQuantity : 0;
    if (!foundProd[0].inv?.inStock || stockQty <= 0) {
      res.status(409).json({ error: 'This piece is currently out of stock.' });
      return;
    }

    const cart = await resolveOrCreateActiveCart(req, true);
    const existingItem = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.cartId, cart!.id),
          eq(cartItems.productId, foundProd[0].product.id),
          eq(cartItems.sizeSummary, sizeSummary),
          eq(cartItems.variant, variant)
        )
      )
      .limit(1);

    if (existingItem.length > 0) {
      const nextQty = existingItem[0].quantity + quantity;
      if (nextQty > stockQty) {
        res.status(409).json({
          error: `Only ${stockQty} piece(s) available in atelier stock.`,
        });
        return;
      }
      await db
        .update(cartItems)
        .set({ quantity: nextQty, updatedAt: new Date() })
        .where(eq(cartItems.id, existingItem[0].id));
    } else {
      if (quantity > stockQty) {
        res.status(409).json({
          error: `Only ${stockQty} piece(s) available in atelier stock.`,
        });
        return;
      }
      await db.insert(cartItems).values({
        cartId: cart!.id,
        productId: foundProd[0].product.id,
        variant,
        sizeSummary,
        quantity,
      });
    }

    res.status(201).json(await buildCartResponse(cart!));
  } catch (err) {
    console.error('Add to cart failed:', err);
    res.status(500).json({ error: 'Unable to update shopping cart.' });
  }
});

// PATCH /api/cart/items/:itemId
cartRouter.patch('/cart/items/:itemId', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const itemId = Number(req.params.itemId);
    const quantity = Math.floor(Number(req.body?.quantity));
    if (!Number.isFinite(itemId) || !Number.isFinite(quantity)) {
      res.status(400).json({ error: 'Invalid cart item payload.' });
      return;
    }

    const cart = await resolveOrCreateActiveCart(req, false);
    if (!cart) {
      res.status(404).json({ error: 'Active shopping cart not found.' });
      return;
    }

    if (quantity <= 0) {
      await db
        .delete(cartItems)
        .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));
      res.json(await buildCartResponse(cart));
      return;
    }

    const existing = await db
      .select({
        item: cartItems,
        inv: inventory,
      })
      .from(cartItems)
      .leftJoin(inventory, eq(inventory.productId, cartItems.productId))
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)))
      .limit(1);

    if (existing.length === 0) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }

    const stockQty = existing[0].inv?.stockQuantity ?? 0;
    if (quantity > stockQty) {
      res.status(409).json({ error: `Only ${stockQty} piece(s) available in stock.` });
      return;
    }

    await db
      .update(cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, itemId));

    res.json(await buildCartResponse(cart));
  } catch (err) {
    console.error('Update cart item failed:', err);
    res.status(500).json({ error: 'Unable to update cart item.' });
  }
});

// DELETE /api/cart/items/:itemId
cartRouter.delete('/cart/items/:itemId', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    const itemId = Number(req.params.itemId);
    const cart = await resolveOrCreateActiveCart(req, false);
    if (!cart || !Number.isFinite(itemId)) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));
    res.json(await buildCartResponse(cart));
  } catch (err) {
    console.error('Delete cart item failed:', err);
    res.status(500).json({ error: 'Unable to remove cart item.' });
  }
});

// DELETE /api/cart
cartRouter.delete('/cart', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    const cart = await resolveOrCreateActiveCart(req, false);
    if (cart) {
      await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
      await db
        .update(shoppingCarts)
        .set({ couponCode: '', updatedAt: new Date() })
        .where(eq(shoppingCarts.id, cart.id));
      res.json(await buildCartResponse({ ...cart, couponCode: '' }));
      return;
    }
    res.json({ cartToken: '', items: [], itemCount: 0, subtotalMad: 0, discountMad: 0, totalAfterDiscountMad: 0 });
  } catch (err) {
    console.error('Clear cart failed:', err);
    res.status(500).json({ error: 'Unable to clear shopping cart.' });
  }
});

// POST /api/cart/coupon
cartRouter.post('/cart/coupon', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const cart = await resolveOrCreateActiveCart(req, true);
    const current = await buildCartResponse(cart!);
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const check = await validateCouponOnServer(rawCode, current.subtotalMad);
    if (check.error || !check.coupon) {
      res.status(400).json({ error: check.error || 'Invalid coupon code.' });
      return;
    }

    const [updatedCart] = await db
      .update(shoppingCarts)
      .set({ couponCode: check.coupon.code, updatedAt: new Date() })
      .where(eq(shoppingCarts.id, cart!.id))
      .returning();

    res.json(await buildCartResponse(updatedCart));
  } catch (err) {
    console.error('Apply cart coupon failed:', err);
    res.status(500).json({ error: 'Unable to apply coupon.' });
  }
});

// DELETE /api/cart/coupon
cartRouter.delete('/cart/coupon', attachAuthOptional, async (req: AuthRequest, res: Response) => {
  try {
    const cart = await resolveOrCreateActiveCart(req, false);
    if (!cart) {
      res.status(404).json({ error: 'Cart not found.' });
      return;
    }
    const [updated] = await db
      .update(shoppingCarts)
      .set({ couponCode: '', updatedAt: new Date() })
      .where(eq(shoppingCarts.id, cart.id))
      .returning();
    res.json(await buildCartResponse(updated));
  } catch (err) {
    console.error('Remove cart coupon failed:', err);
    res.status(500).json({ error: 'Unable to remove coupon.' });
  }
});

// POST /api/cart/sync (merge guest cart + client items into authenticated user cart)
cartRouter.post('/cart/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const guestToken = extractCartToken(req);
    const incomingItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const userCart = await resolveOrCreateActiveCart(req, true);

    if (guestToken && guestToken !== userCart!.cartToken) {
      const guestCartRows = await db
        .select()
        .from(shoppingCarts)
        .where(and(eq(shoppingCarts.cartToken, guestToken), eq(shoppingCarts.status, 'active')))
        .limit(1);

      if (guestCartRows.length > 0 && !guestCartRows[0].userId) {
        const guestItems = await db
          .select()
          .from(cartItems)
          .where(eq(cartItems.cartId, guestCartRows[0].id));

        for (const gi of guestItems) {
          const dup = await db
            .select()
            .from(cartItems)
            .where(
              and(
                eq(cartItems.cartId, userCart!.id),
                eq(cartItems.productId, gi.productId),
                eq(cartItems.sizeSummary, gi.sizeSummary),
                eq(cartItems.variant, gi.variant)
              )
            )
            .limit(1);
          if (dup.length > 0) {
            await db
              .update(cartItems)
              .set({ quantity: dup[0].quantity + gi.quantity, updatedAt: new Date() })
              .where(eq(cartItems.id, dup[0].id));
          } else {
            await db.insert(cartItems).values({
              cartId: userCart!.id,
              productId: gi.productId,
              variant: gi.variant,
              sizeSummary: gi.sizeSummary,
              quantity: gi.quantity,
            });
          }
        }
        await db
          .update(shoppingCarts)
          .set({ status: 'converted', updatedAt: new Date() })
          .where(eq(shoppingCarts.id, guestCartRows[0].id));
      }
    }

    for (const rawItem of incomingItems.slice(0, 25)) {
      const extId = typeof rawItem?.productId === 'string' ? rawItem.productId.trim() : '';
      const qty = Math.max(1, Math.min(20, Math.floor(Number(rawItem?.quantity || 1))));
      const variant = typeof rawItem?.variant === 'string' ? rawItem.variant.slice(0, 80) : 'Standard';
      const sizeSummary =
        typeof rawItem?.sizeSummary === 'string' ? rawItem.sizeSummary.slice(0, 120) : '';
      if (!extId) continue;

      const prod = await db
        .select({ id: products.id })
        .from(products)
        .where(and(eq(products.externalId, extId), eq(products.status, 'published')))
        .limit(1);
      if (prod.length === 0) continue;

      const existing = await db
        .select()
        .from(cartItems)
        .where(
          and(
            eq(cartItems.cartId, userCart!.id),
            eq(cartItems.productId, prod[0].id),
            eq(cartItems.sizeSummary, sizeSummary),
            eq(cartItems.variant, variant)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        await db.insert(cartItems).values({
          cartId: userCart!.id,
          productId: prod[0].id,
          variant,
          sizeSummary,
          quantity: qty,
        });
      }
    }

    res.json(await buildCartResponse(userCart!));
  } catch (err) {
    console.error('Cart sync failed:', err);
    res.status(500).json({ error: 'Unable to synchronize cart.' });
  }
});
