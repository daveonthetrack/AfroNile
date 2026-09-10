'use client';

import Image from 'next/image';

import React from 'react';
import { AlertCircle, Plus, ShoppingBag, X } from 'lucide-react';
import { useDialog } from '@/lib/hooks/use-dialog';
import { resolveProductImageUrl } from '../../../lib/product-image';
import { useCartStore } from '../hooks/useCartStore';

export type ShopProduct = {
  id: string;
  title: string;
  priceCents: number;
  sku: string;
  stockQuantity: number;
  imageUrl: string | null;
};

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });
}

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: ShopProduct;
  onClose: () => void;
}) {
  const { addItem } = useCartStore();
  const dialogRef = useDialog(true, onClose);
  const imageSrc = resolveProductImageUrl(product.imageUrl, product.title);
  const outOfStock = product.stockQuantity <= 0;
  const lowStock = product.stockQuantity > 0 && product.stockQuantity <= 10;
  const canPurchase = !outOfStock;

  const handleAddToCart = () => {
    if (!canPurchase) return;

    addItem({
      id: product.id,
      title: product.title,
      priceCents: product.priceCents,
      sku: product.sku,
      type: 'MERCHANDISE',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close product details"
        className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-in fade-in-0"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#14110f] shadow-2xl animate-in slide-in-from-bottom duration-300 sm:rounded-2xl sm:slide-in-from-bottom-0 sm:zoom-in-95"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
            Product details
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 overflow-y-auto md:grid-cols-2">
          <div className="relative aspect-square w-full border-b border-white/10 bg-[#f7f1e8] md:aspect-auto md:min-h-[420px] md:border-b-0 md:border-r">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-[#e8dcc8]/40" />
            <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-8">
              {imageSrc ? (
                <Image
                  width={640}
                  height={640}
                  unoptimized={!imageSrc.startsWith('/')}
                  src={imageSrc}
                  alt={product.title}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 text-zinc-500">
                  <ShoppingBag className="h-14 w-14 stroke-[0.75] text-zinc-400" />
                  <span className="font-mono text-[9px] uppercase tracking-widest">
                    Premium Artifact
                  </span>
                </div>
              )}
            </div>

            {lowStock && (
              <span className="absolute top-4 right-4 rounded-md border border-amber-500/30 bg-amber-500/95 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-black">
                Low stock
              </span>
            )}
            {outOfStock && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0f0a08]/70 backdrop-blur-[2px]">
                <AlertCircle className="h-6 w-6 text-zinc-200" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                  Out of stock
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-8 p-5 sm:p-6">
            <div className="space-y-5 text-left">
              <div className="space-y-2">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-primary/90">
                  Official merchandise
                </span>
                <h2
                  id="product-detail-title"
                  className="font-serif text-2xl font-bold leading-tight text-white sm:text-3xl"
                >
                  {product.title}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  The item and variant shown in the title are what you’ll receive. Contact AfroNile
                  to confirm shipping arrangements before ordering.
                </p>
              </div>

              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                SKU {product.sku}
                {!outOfStock && ` · ${product.stockQuantity} available`}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-5">
              <span className="font-mono text-2xl font-bold tabular-nums text-white">
                {formatPrice(product.priceCents)}
              </span>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canPurchase}
                className="flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/20 transition hover:bg-primary/95 active:scale-98 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
              >
                <Plus className="h-4 w-4" />
                <span>{outOfStock ? 'Unavailable' : 'Add to cart'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
