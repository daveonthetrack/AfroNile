import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { ShopClient } from './shop-client';
import { JsonLd } from '@/components/shared/json-ld';
import { productSchema } from '@/lib/structured-data';

export const revalidate = 300;

export default async function ShopPage() {
  // 1. Fetch products of type MERCHANDISE
  const products = await prisma.product.findMany({
    where: { type: 'MERCHANDISE' },
    orderBy: { priceCents: 'asc' },
  });

  return (
    <>
      {products.length > 0 && <JsonLd data={products.map((p) => productSchema(p))} />}
      <ShopClient
        products={products.map((p) => ({
          id: p.id,
          title: p.title,
          priceCents: p.priceCents,
          sku: p.sku,
          stockQuantity: p.stockQuantity,
          imageUrl: p.imageUrl,
        }))}
      />
    </>
  );
}

export const metadata = pageMetadata(
  'AfroNile Shop | THE NEW WAVE Vinyl, Tees & Album',
  'Official AfroNile merch: THE NEW WAVE on vinyl and as a digital album, plus tour tees. Wear the root, carry the groove.',
  '/shop',
  { absoluteTitle: true },
);
