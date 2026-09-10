import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@repo/database';
import Stripe from 'stripe';
import { verifyAdminFromRequest } from '@/lib/auth';
import { getStripeSecretKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminFromRequest(req)) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const secretKey = getStripeSecretKey();

    const stripe = new Stripe(secretKey, {
      apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
    });

    // 2. Fetch all active products from Stripe
    const stripeProducts = await stripe.products.list({ active: true, limit: 100 });

    const syncedList: string[] = [];

    if (stripeProducts.data.length > 0) {
      // SCENARIO A: Stripe has products. Import/Sync them to local Database
      for (const sp of stripeProducts.data) {
        const prices = await stripe.prices.list({ product: sp.id, active: true });
        const price = prices.data.find(
          (price) =>
            price.currency === 'usd' && price.type === 'one_time' && price.unit_amount !== null,
        );
        if (!price || price.unit_amount === null) {
          syncedList.push(`Skipped ${sp.name}: no active one-time USD price.`);
          continue;
        }
        const priceCents = price.unit_amount;

        const sku = sp.metadata.sku || `STRIPE_${sp.id}`;
        const title = sp.name;
        const requestedType = sp.metadata.type;
        const type =
          requestedType === 'TICKET_DIGITAL' || requestedType === 'VIP_EXPERIENCE'
            ? requestedType
            : 'MERCHANDISE';
        const stock = Number(sp.metadata.stock ?? 0);
        const stockQuantity = Number.isSafeInteger(stock) && stock >= 0 ? stock : 0;

        await prisma.product.upsert({
          where: { sku },
          update: {
            title,
            priceCents,
            type,
          },
          create: {
            sku,
            title,
            priceCents,
            type,
            stockQuantity,
          },
        });

        syncedList.push(`Imported Stripe Product: "${title}" ($${(priceCents / 100).toFixed(2)})`);
      }

      return NextResponse.json({
        success: true,
        action: 'import',
        message: `Synced ${syncedList.length} products from Stripe to your local database catalog.`,
        details: syncedList,
      });
    } else {
      // SCENARIO B: Stripe is empty. Export local catalog products to Stripe account
      const localProducts = await prisma.product.findMany();
      if (localProducts.length === 0) {
        return NextResponse.json(
          { error: 'No database catalog items to seed. Please run seed script first.' },
          { status: 404 },
        );
      }

      for (const lp of localProducts) {
        // Skip digital album placeholder if it has SKU prefix ALBUM_ but is mock
        const sp = await stripe.products.create(
          {
            name: lp.title,
            description: `AfroNile catalog item: ${lp.title}`,
            metadata: {
              sku: lp.sku,
              type: lp.type,
              stock: String(lp.stockQuantity),
            },
          },
          { idempotencyKey: `catalog-product:${lp.id}` },
        );

        await stripe.prices.create(
          {
            product: sp.id,
            unit_amount: lp.priceCents,
            currency: 'usd',
          },
          { idempotencyKey: `catalog-price:${lp.id}:${lp.priceCents}` },
        );

        syncedList.push(
          `Exported local Product: "${lp.title}" ($${(lp.priceCents / 100).toFixed(2)})`,
        );
      }

      return NextResponse.json({
        success: true,
        action: 'export',
        message: `Registered ${syncedList.length} local products directly into your Stripe Dashboard catalog.`,
        details: syncedList,
      });
    }
  } catch (error: unknown) {
    console.error('Stripe Catalog Sync Error:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}
