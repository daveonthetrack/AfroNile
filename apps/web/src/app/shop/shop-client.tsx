'use client';

import React, { useState } from 'react';
import { ShoppingBag, Plus, AlertCircle } from 'lucide-react';
import { useCartStore } from '../../modules/commerce/hooks/useCartStore';
import { cn } from '../../lib/utils';
import { resolveProductImageUrl } from '../../lib/product-image';
import {
  ProductDetailModal,
  type ShopProduct,
} from '../../modules/commerce/components/product-detail-modal';

export interface ShopClientProps {
  products: ShopProduct[];
}

export function ShopClient({ products }: ShopClientProps) {
  const { addItem } = useCartStore();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);

  const handleAddToCart = (product: ShopProduct, event?: React.MouseEvent) => {
    event?.stopPropagation();
    const size = selectedSizes[product.id] ? ` (${selectedSizes[product.id]})` : '';
    addItem({
      id: product.id,
      title: `${product.title}${size}`,
      priceCents: product.priceCents,
      sku: product.sku,
      type: 'MERCHANDISE',
    });
  };

  const handleSelectSize = (productId: string, size: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const renderProductGraphic = (title: string, imageUrl: string | null) => {
    const src = resolveProductImageUrl(imageUrl, title);

    if (src) {
      return (
        <img
          src={src}
          alt={title}
          className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-2 p-8 text-zinc-500">
        <ShoppingBag className="h-12 w-12 stroke-[0.75] text-zinc-400" />
        <span className="font-mono text-[8px] uppercase tracking-widest">Premium Artifact</span>
      </div>
    );
  };

  return (
    <div className="space-y-16 pt-16 select-none">
      
      {/* Banner */}
      <div className="border-b border-white/10 pb-6 text-left">
        <h1 className="flex items-center gap-3 text-4xl font-serif font-black tracking-wide text-white">
          <ShoppingBag className="h-7 w-7 text-primary" />
          <span>MERCH</span>
        </h1>
        <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-300">
          Premium Artifacts & Physical Releases
        </p>
      </div>

      {/* Merch grid */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
        {products.length === 0 ? (
          <div className="col-span-full rounded-[2rem] border border-dashed border-white/10 py-20 text-center font-mono text-zinc-400">
            No catalog items currently listed.
          </div>
        ) : (
          products.map((item) => {
            const isClothing = item.title.toLowerCase().includes('shirt') || item.title.toLowerCase().includes('tee') || item.title.toLowerCase().includes('hoodie');
            const sizes = ['S', 'M', 'L', 'XL'];
            const activeSize = selectedSizes[item.id] || '';

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedProduct(item)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedProduct(item);
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/15 bg-[#1a1512] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:bg-[#221c18] hover:shadow-[0_24px_60px_rgba(217,95,48,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <div className="space-y-5 text-left">
                  {/* Bright product stage so merch is fully visible */}
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/5 bg-[#f7f1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-[#e8dcc8]/40" />
                    <div className="relative h-full w-full">
                      {renderProductGraphic(item.title, item.imageUrl)}
                    </div>
                    
                    {item.stockQuantity <= 10 && item.stockQuantity > 0 && (
                      <span className="absolute top-3 right-3 rounded-md border border-amber-500/30 bg-amber-500/95 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-black">
                        LOW STOCK
                      </span>
                    )}
                    
                    {item.stockQuantity === 0 && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0f0a08]/70 backdrop-blur-[2px]">
                        <AlertCircle className="h-6 w-6 text-zinc-200" />
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                          OUT OF STOCK
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="space-y-3 px-1">
                    <div className="space-y-1">
                      <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-primary/90">
                        {item.sku.startsWith('ALBUM_') ? 'Physical Wax Release' : 'Boutique Collection'}
                      </span>
                      <h3 className="truncate text-base font-bold text-white">{item.title}</h3>
                    </div>

                    {isClothing && item.stockQuantity > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <span className="block font-mono text-[8px] font-bold uppercase tracking-widest text-zinc-400">Select Size</span>
                        <div className="flex gap-1.5">
                          {sizes.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={(event) => handleSelectSize(item.id, s, event)}
                              className={cn(
                                'h-7 w-9 rounded-md font-mono text-[9px] font-bold border transition-all',
                                activeSize === s 
                                  ? 'border-white bg-white text-black' 
                                  : 'border-white/15 bg-black/30 text-zinc-300 hover:border-white/40 hover:text-white'
                              )}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 px-1">
                  <span className="font-mono text-lg font-bold tabular-nums text-white">
                    {formatPrice(item.priceCents)}
                  </span>
                  
                  <button
                    type="button"
                    onClick={(event) => handleAddToCart(item, event)}
                    disabled={item.stockQuantity === 0}
                    className="flex h-10 items-center gap-1.5 rounded-lg bg-primary px-5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/20 transition hover:bg-primary/95 active:scale-98 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Purchase</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
