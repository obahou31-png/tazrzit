import crypto from 'crypto';
import { and, asc, desc, eq, inArray, or } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import { db } from '../../db/index.ts';
import { resolveProductZgh } from '../../data/tamazightCatalog.ts';
import { ensureDatabaseSeeded } from '../../db/seed.ts';
import {
  cartItems,
  coupons,
  inventory,
  orderItems,
  orders,
  payments,
  productImages,
  products,
  shipping,
  shippingMethods,
  shoppingCarts,
  users,
} from '../../db/schema.ts';
import { MOROCCAN_CITIES } from '../../data/marketplaceTranslations.ts';
import { mapOrderRow } from '../mappers.ts';
import {
  type AuthRequest,
  createNotification,
  requireAuth,
  requireVerifiedUser,
} from '../middleware.ts';
import { createRateLimiter, isValidEmail } from '../security.ts';

export const orderRouter = Router();

const checkoutLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 20,
  keyPrefix: 'checkout',
});

function getPaymentGatewayStatus() {
  const stripeKey = process.env['STRIPE_SECRET_KEY']?.trim() || '';
  const cmiMerchant = process.env['CMI_MERCHANT_ID']?.trim() || '';
  const cmiSecret = process.env['CMI_SECRET_KEY']?.trim() || '';
  const stripeEnabled = stripeKey.length > 0;
  const cmiEnabled = cmiMerchant.length > 0 && cmiSecret.length > 0;

  return {
    codEnabled: true,
    wireEnabled: true,
    stripeEnabled,
    cmiEnabled,
    bankCardGatewayConfigured: stripeEnabled || cmiEnabled,
    gatewayProvider: stripeEnabled ? 'stripe' : cmiEnabled ? 'cmi_morocco' : null,
  };
}

// GET /api/shipping/methods
orderRouter.get('/shipping/methods', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const methods = await db
      .select()
      .from(shippingMethods)
      .where(eq(shippingMethods.isActive, true))
      .orderBy(asc(shippingMethods.sortOrder));

    res.json({
      methods,
      cities: MOROCCAN_CITIES,
    });
  } catch (err) {
    console.error('Shipping methods fetch failed:', err);
    res.status(500).json({ error: 'Unable to load shipping methods.' });
  }
});

// POST /api/shipping/quote
orderRouter.post('/shipping/quote', async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const methodCode = typeof req.body?.shippingMethod === 'string' ? req.body.shippingMethod.trim() : 'standard_morocco';
    const subtotalMad = Math.max(0, Number(req.body?.subtotalMad || 0));

    const found = await db
      .select()
      .from(shippingMethods)
      .where(and(eq(shippingMethods.code, methodCode), eq(shippingMethods.isActive, true)))
      .limit(1);

    if (found.length === 0) {
      res.status(404).json({ error: 'Shipping method not found.' });
      return;
    }

    const m = found[0];
    const isFree =
      typeof m.freeThresholdMad === 'number' && subtotalMad >= m.freeThresholdMad;

    res.json({
      code: m.code,
      carrierName: m.carrierName,
      shippingCostMad: isFree ? 0 : m.costMad,
      freeThresholdMad: m.freeThresholdMad,
      freeShippingApplied: isFree,
    });
  } catch (err) {
    console.error('Shipping quote failed:', err);
    res.status(500).json({ error: 'Unable to calculate shipping quote.' });
  }
});

// GET /api/payments/config
orderRouter.get('/payments/config', (_req: Request, res: Response) => {
  res.json(getPaymentGatewayStatus());
});

// POST /api/payments/stripe/intent (clean gateway readiness — never fakes payment confirmation)
orderRouter.post('/payments/stripe/intent', requireVerifiedUser, async (req: AuthRequest, res: Response) => {
  const gw = getPaymentGatewayStatus();
  if (!gw.stripeEnabled) {
    res.status(503).json({
      configured: false,
      error: 'Stripe payment gateway is not configured on the server yet. Cash on Delivery or Atelier Wire are available.',
    });
    return;
  }

  const orderNumber = typeof req.body?.orderNumber === 'string' ? req.body.orderNumber.trim() : '';
  const rows = await db
    .select()
    .from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.userId, req.authUser!.dbId)))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  res.status(200).json({
    configured: true,
    provider: 'stripe',
    orderNumber: rows[0].orderNumber,
    amountMad: rows[0].totalMad,
    currency: 'MAD',
  });
});

// POST /api/payments/cmi/session (Moroccan CMI gateway readiness)
orderRouter.post('/payments/cmi/session', requireVerifiedUser, async (req: AuthRequest, res: Response) => {
  const gw = getPaymentGatewayStatus();
  if (!gw.cmiEnabled) {
    res.status(503).json({
      configured: false,
      error: 'CMI Morocco payment gateway credentials are not configured yet. Cash on Delivery remains available.',
    });
    return;
  }

  const orderNumber = typeof req.body?.orderNumber === 'string' ? req.body.orderNumber.trim() : '';
  const rows = await db
    .select()
    .from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.userId, req.authUser!.dbId)))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  res.status(200).json({
    configured: true,
    provider: 'cmi_morocco',
    orderNumber: rows[0].orderNumber,
    amountMad: rows[0].totalMad,
    currency: '504',
  });
});

// POST /api/payments/webhooks/stripe (signature verification scaffold)
orderRouter.post('/payments/webhooks/stripe', async (req: Request, res: Response) => {
  const webhookSecret = process.env['STRIPE_WEBHOOK_SECRET']?.trim();
  if (!webhookSecret) {
    res.status(503).json({ error: 'Stripe webhook secret is not configured.' });
    return;
  }
  const sigHeader = req.headers['stripe-signature'];
  if (typeof sigHeader !== 'string' || !sigHeader.includes('v1=')) {
    res.status(400).json({ error: 'Missing or invalid Stripe signature header.' });
    return;
  }
  const payload = JSON.stringify(req.body ?? {});
  const parts = Object.fromEntries(sigHeader.split(',').map((p) => p.split('=')));
  const timestamp = parts['t'] || '';
  const providedSig = parts['v1'] || '';
  const expectedSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${payload}`)
    .digest('hex');

  const bufA = Buffer.from(providedSig, 'hex');
  const bufB = Buffer.from(expectedSig, 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    res.status(401).json({ error: 'Webhook signature verification failed.' });
    return;
  }

  res.json({ received: true });
});

// POST /api/payments/webhooks/cmi (HMAC verification scaffold)
orderRouter.post('/payments/webhooks/cmi', async (req: Request, res: Response) => {
  const cmiSecret = process.env['CMI_SECRET_KEY']?.trim();
  if (!cmiSecret) {
    res.status(503).json({ error: 'CMI webhook secret is not configured.' });
    return;
  }
  const providedHash = typeof req.body?.HASH === 'string' ? req.body.HASH : '';
  const orderRef = typeof req.body?.oid === 'string' ? req.body.oid : '';
  const amount = typeof req.body?.amount === 'string' ? req.body.amount : '';
  if (!providedHash || !orderRef) {
    res.status(400).json({ error: 'Missing CMI callback verification fields.' });
    return;
  }
  const expectedHash = crypto
    .createHmac('sha512', cmiSecret)
    .update(`${orderRef}|${amount}`)
    .digest('base64');

  const a = Buffer.from(providedHash, 'utf8');
  const b = Buffer.from(expectedHash, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: 'Invalid CMI signature.' });
    return;
  }

  res.json({ status: 'ACTION=POSTAUTH' });
});

// POST /api/orders (server-calculated prices/totals, atomic stock decrement, idempotency protection)
orderRouter.post('/orders', checkoutLimiter, requireVerifiedUser, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const body = req.body ?? {};
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 120) : '';
    const customerEmail =
      typeof body.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase().slice(0, 160) : '';
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim().slice(0, 40) : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 80) : '';
    const addressLine = typeof body.addressLine === 'string' ? body.addressLine.trim().slice(0, 240) : '';
    const deliveryInstructions =
      typeof body.deliveryInstructions === 'string' ? body.deliveryInstructions.trim().slice(0, 400) : '';
    const shippingMethodCode =
      typeof body.shippingMethod === 'string' ? body.shippingMethod.trim() : 'standard_morocco';
    const paymentMethod =
      body.paymentMethod === 'bank_card_gateway' || body.paymentMethod === 'international_wire'
        ? body.paymentMethod
        : 'cash_on_delivery';
    const couponCodeRaw =
      typeof body.couponCode === 'string' ? body.couponCode.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '') : '';

    const rawHeaderKey = req.headers['x-idempotency-key'];
    const idempotencyKey =
      typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()
        ? body.idempotencyKey.trim().slice(0, 96)
        : typeof rawHeaderKey === 'string' && rawHeaderKey.trim()
          ? rawHeaderKey.trim().slice(0, 96)
          : null;

    if (customerName.length < 2 || !isValidEmail(customerEmail) || customerPhone.length < 5 || city.length < 2 || addressLine.length < 4) {
      res.status(400).json({ error: 'Please provide complete shipping recipient details.' });
      return;
    }

    const incomingItems = Array.isArray(body.items) ? body.items.slice(0, 25) : [];
    if (incomingItems.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item.' });
      return;
    }

    // Duplicate order submission prevention via idempotencyKey
    if (idempotencyKey) {
      const existingOrder = await db
        .select()
        .from(orders)
        .where(and(eq(orders.idempotencyKey, idempotencyKey), eq(orders.userId, req.authUser!.dbId)))
        .limit(1);

      if (existingOrder.length > 0) {
        const existingItems = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, existingOrder[0].id));
        res.status(200).json({
          order: mapOrderRow(existingOrder[0], req.authUser!.uid, existingItems),
          deduplicated: true,
        });
        return;
      }
    }

    const gwStatus = getPaymentGatewayStatus();

    const createdResult = await db.transaction(async (tx) => {
      // 1. Verify Shipping Method on server
      const shipRows = await tx
        .select()
        .from(shippingMethods)
        .where(and(eq(shippingMethods.code, shippingMethodCode), eq(shippingMethods.isActive, true)))
        .limit(1);
      if (shipRows.length === 0) {
        throw Object.assign(new Error('Selected shipping method is unavailable.'), { statusCode: 400 });
      }
      const shipMethod = shipRows[0];

      // 2. Lock and compute authoritative item prices and stock
      let subtotalMad = 0;
      const preparedItems: Array<{
        productId: number;
        productExternalId: string;
        sku: string;
        titleSnapshot: { en: string; fr: string; ar: string; zgh?: string };
        unitPriceMad: number;
        quantity: number;
        lineTotalMad: number;
        sizeSummary: string;
        variant: string;
        imagePath: string;
      }> = [];

      for (const item of incomingItems) {
        const prodExtId = typeof item?.productId === 'string' ? item.productId.trim() : '';
        const qty = Math.floor(Number(item?.quantity || 0));
        const sizeSummary = typeof item?.sizeSummary === 'string' ? item.sizeSummary.trim().slice(0, 120) : '';
        const variant = typeof item?.variant === 'string' ? item.variant.trim().slice(0, 80) : 'Standard';

        if (!prodExtId || qty < 1 || qty > 25) {
          throw Object.assign(new Error('Invalid item quantity or product identifier.'), { statusCode: 400 });
        }

        const prodRows = await tx
          .select()
          .from(products)
          .where(and(eq(products.externalId, prodExtId), eq(products.status, 'published')))
          .limit(1);

        if (prodRows.length === 0) {
          throw Object.assign(new Error(`Product ${prodExtId} is unavailable.`), { statusCode: 404 });
        }
        const prod = prodRows[0];

        const invRows = await tx
          .select()
          .from(inventory)
          .where(eq(inventory.productId, prod.id))
          .for('update')
          .limit(1);

        const inv = invRows[0];
        if (!inv || !inv.inStock || inv.stockQuantity < qty) {
          throw Object.assign(
            new Error(`Insufficient stock for ${prod.titleEn}. Available: ${inv?.stockQuantity ?? 0}.`),
            { statusCode: 409 }
          );
        }

        const nextStock = inv.stockQuantity - qty;
        await tx
          .update(inventory)
          .set({
            stockQuantity: nextStock,
            inStock: nextStock > 0,
            updatedAt: new Date(),
          })
          .where(eq(inventory.id, inv.id));

        const imgs = await tx
          .select()
          .from(productImages)
          .where(eq(productImages.productId, prod.id))
          .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder))
          .limit(1);

        const hasSale =
          typeof prod.salePriceMad === 'number' &&
          prod.salePriceMad > 0 &&
          prod.salePriceMad < prod.priceMad;
        const unitPriceMad = hasSale ? prod.salePriceMad! : prod.priceMad;
        const lineTotalMad = unitPriceMad * qty;
        subtotalMad += lineTotalMad;

        preparedItems.push({
          productId: prod.id,
          productExternalId: prod.externalId,
          sku: prod.sku,
          titleSnapshot: {
            en: prod.titleEn,
            fr: prod.titleFr,
            ar: prod.titleAr,
            zgh: resolveProductZgh(prod.externalId, {
              title: prod.titleEn,
              subtitle: prod.subtitleEn,
              description: prod.descriptionEn,
              silverPurity: prod.materialsEn,
              dimensionsSummary: prod.dimensionsEn,
              origin: prod.originEn,
              craftsmanshipNote: prod.craftsmanshipNoteEn,
            }).title,
          },
          unitPriceMad,
          quantity: qty,
          lineTotalMad,
          sizeSummary,
          variant,
          imagePath: imgs[0]?.url || '',
        });
      }

      // 3. Validate coupon strictly on server
      let discountMad = 0;
      let appliedCouponCode = '';
      if (couponCodeRaw) {
        const couponRows = await tx
          .select()
          .from(coupons)
          .where(eq(coupons.code, couponCodeRaw))
          .for('update')
          .limit(1);

        if (couponRows.length === 0 || !couponRows[0].active) {
          throw Object.assign(new Error('Invalid or inactive coupon code.'), { statusCode: 400 });
        }
        const c = couponRows[0];
        if (typeof c.maxUses === 'number' && c.usedCount >= c.maxUses) {
          throw Object.assign(new Error('Coupon usage limit has been reached.'), { statusCode: 400 });
        }
        if (subtotalMad < c.minOrderMad) {
          throw Object.assign(new Error(`Minimum order ${c.minOrderMad} MAD required for ${c.code}.`), { statusCode: 400 });
        }

        discountMad =
          c.discountType === 'fixed_mad'
            ? Math.min(subtotalMad, c.discountValue)
            : Math.round((subtotalMad * c.discountValue) / 100);
        appliedCouponCode = c.code;

        await tx
          .update(coupons)
          .set({ usedCount: c.usedCount + 1, updatedAt: new Date() })
          .where(eq(coupons.id, c.id));
      }

      // 4. Server-calculated shipping & final total
      const freeShipping =
        typeof shipMethod.freeThresholdMad === 'number' &&
        subtotalMad >= shipMethod.freeThresholdMad;
      const shippingCostMad = freeShipping ? 0 : shipMethod.costMad;
      const totalMad = Math.max(0, subtotalMad - discountMad + shippingCostMad);

      const externalId = `ord_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const orderNumber = `TZ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

      const paymentStatus =
        paymentMethod === 'cash_on_delivery'
          ? 'cod_pending'
          : gwStatus.bankCardGatewayConfigured && paymentMethod === 'bank_card_gateway'
            ? 'gateway_unconfigured_pending'
            : 'gateway_unconfigured_pending';

      const [orderRow] = await tx
        .insert(orders)
        .values({
          externalId,
          orderNumber,
          idempotencyKey,
          userId: req.authUser!.dbId,
          customerName,
          customerEmail,
          customerPhone,
          city,
          addressLine,
          deliveryInstructions,
          shippingMethod: shipMethod.code,
          shippingCostMad,
          paymentMethod,
          paymentStatus,
          couponCode: appliedCouponCode,
          discountMad,
          subtotalMad,
          totalMad,
          status: 'pending',
          trackingCode: '',
          carrierName: shipMethod.carrierName,
          adminNote: '',
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          preparedItems.map((pi) => ({
            orderId: orderRow.id,
            ...pi,
          }))
        )
        .returning();

      await tx.insert(payments).values({
        orderId: orderRow.id,
        provider:
          paymentMethod === 'cash_on_delivery'
            ? 'cod'
            : paymentMethod === 'international_wire'
              ? 'bank_wire'
              : gwStatus.gatewayProvider || 'unconfigured_card_gateway',
        method: paymentMethod,
        status:
          paymentMethod === 'cash_on_delivery'
            ? 'pending'
            : paymentMethod === 'bank_card_gateway' && !gwStatus.bankCardGatewayConfigured
              ? 'requires_gateway_config'
              : 'pending',
        amountMad: totalMad,
        currency: 'MAD',
      });

      await tx.insert(shipping).values({
        orderId: orderRow.id,
        shippingMethodCode: shipMethod.code,
        carrierName: shipMethod.carrierName,
        trackingNumber: '',
        destinationCity: city,
        shippingCostMad,
        estimatedDelivery: shipMethod.etaEn,
        status: 'pending',
      });

      // Clear authenticated user's active cart if present
      const userCarts = await tx
        .select({ id: shoppingCarts.id })
        .from(shoppingCarts)
        .where(and(eq(shoppingCarts.userId, req.authUser!.dbId), eq(shoppingCarts.status, 'active')));

      for (const uc of userCarts) {
        await tx.delete(cartItems).where(eq(cartItems.cartId, uc.id));
        await tx
          .update(shoppingCarts)
          .set({ status: 'converted', couponCode: '', updatedAt: new Date() })
          .where(eq(shoppingCarts.id, uc.id));
      }

      return { orderRow, insertedItems };
    });

    await createNotification({
      userId: req.authUser!.dbId,
      audience: 'customer',
      type: 'order_created',
      title: `Order ${createdResult.orderRow.orderNumber} Received`,
      message: `Your TAZRZIT reservation for ${createdResult.orderRow.totalMad} MAD has been received.`,
      metadata: { orderNumber: createdResult.orderRow.orderNumber },
    });

    await createNotification({
      userId: null,
      audience: 'admin',
      type: 'order_created',
      title: `New Order ${createdResult.orderRow.orderNumber}`,
      message: `${customerName} (${city}) placed an order totaling ${createdResult.orderRow.totalMad} MAD.`,
      metadata: { orderNumber: createdResult.orderRow.orderNumber },
    });

    res.status(201).json({
      order: mapOrderRow(createdResult.orderRow, req.authUser!.uid, createdResult.insertedItems),
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode: number }).statusCode)
        : 500;
    const msg =
      statusCode < 500 && err instanceof Error
        ? err.message
        : 'Unable to register order right now.';
    if (statusCode >= 500) {
      console.error('Create order transaction failed:', err);
    }
    res.status(statusCode).json({ error: msg });
  }
});

// GET /api/orders (authenticated customer's orders)
orderRouter.get('/orders', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, req.authUser!.dbId))
      .orderBy(desc(orders.createdAt))
      .limit(100);

    if (orderRows.length === 0) {
      res.json({ orders: [] });
      return;
    }

    const ids = orderRows.map((o) => o.id);
    const itemsRows = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, ids));

    const itemsByOrder = new Map<number, typeof itemsRows>();
    for (const item of itemsRows) {
      const list = itemsByOrder.get(item.orderId) || [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }

    res.json({
      orders: orderRows.map((o) =>
        mapOrderRow(o, req.authUser!.uid, itemsByOrder.get(o.id) || [])
      ),
    });
  } catch (err) {
    console.error('Fetch user orders failed:', err);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

// GET /api/orders/:orderNumberOrId (owner or admin)
orderRouter.get('/orders/:orderNumberOrId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const param = String(req.params.orderNumberOrId || '').trim();
    const found = await db
      .select({
        order: orders,
        userUid: users.uid,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(or(eq(orders.externalId, param), eq(orders.orderNumber, param)))
      .limit(1);

    if (found.length === 0) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const { order, userUid } = found[0];
    if (order.userId !== req.authUser!.dbId && !req.authUser!.isAdmin) {
      res.status(403).json({ error: 'Access denied to this order.' });
      return;
    }

    const [itemsRows, shipRows, paymentRows] = await Promise.all([
      db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
      db.select().from(shipping).where(eq(shipping.orderId, order.id)),
      db.select().from(payments).where(eq(payments.orderId, order.id)),
    ]);

    res.json({
      order: mapOrderRow(order, userUid, itemsRows),
      shipment: shipRows[0] || null,
      payment: paymentRows[0] || null,
    });
  } catch (err) {
    console.error('Get order failed:', err);
    res.status(500).json({ error: 'Failed to load order details.' });
  }
});

// POST /api/orders/:id/cancel (owner cancel + automatic atomic inventory restock)
orderRouter.post('/orders/:id/cancel', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const param = String(req.params.id || '').trim();
    const result = await db.transaction(async (tx) => {
      const found = await tx
        .select()
        .from(orders)
        .where(
          and(
            or(eq(orders.externalId, param), eq(orders.orderNumber, param)),
            eq(orders.userId, req.authUser!.dbId)
          )
        )
        .for('update')
        .limit(1);

      if (found.length === 0) {
        throw Object.assign(new Error('Order not found.'), { statusCode: 404 });
      }
      const ord = found[0];
      if (ord.status !== 'pending' && ord.status !== 'confirmed') {
        throw Object.assign(
          new Error('Order can no longer be cancelled once processing or shipping has started.'),
          { statusCode: 400 }
        );
      }

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, ord.id));
      for (const item of items) {
        const invRows = await tx
          .select()
          .from(inventory)
          .where(eq(inventory.productId, item.productId))
          .for('update')
          .limit(1);
        if (invRows.length > 0) {
          const nextStock = invRows[0].stockQuantity + item.quantity;
          await tx
            .update(inventory)
            .set({ stockQuantity: nextStock, inStock: nextStock > 0, updatedAt: new Date() })
            .where(eq(inventory.id, invRows[0].id));
        }
      }

      const [updated] = await tx
        .update(orders)
        .set({ status: 'cancelled', cancelledAt: new Date(), updatedAt: new Date() })
        .where(eq(orders.id, ord.id))
        .returning();

      await tx
        .update(shipping)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(shipping.orderId, ord.id));

      return { updated, items };
    });

    res.json({
      order: mapOrderRow(result.updated, req.authUser!.uid, result.items),
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode: number }).statusCode)
        : 500;
    const msg = statusCode < 500 && err instanceof Error ? err.message : 'Unable to cancel order.';
    res.status(statusCode).json({ error: msg });
  }
});
