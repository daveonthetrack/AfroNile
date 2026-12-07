'use client';
import { ShirtMockup, isShirtProduct } from '@/components/shared/shirt-mockup';
import { VinylMockup, isVinylProduct } from '@/components/shared/vinyl-mockup';
import { EditorialHeader } from '@/components/shared/editorial-header';

import Image from 'next/image';

import React, { useState } from 'react';
import { ShoppingBag, Plus, AlertCircle } from 'lucide-react';
import { useCartStore } from '../../modules/commerce/hooks/useCartStore';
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
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);

  const handleAddToCart = (product: ShopProduct, event?: React.MouseEvent) => {
    event?.stopPropagation();
    addItem({
      id: product.id,
      title: product.title,
      priceCents: product.priceCents,
      sku: product.sku,
      type: 'MERCHANDISE',
    });
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const renderProductGraphic = (title: string, imageUrl: string | null) => {
    const src = resolveProductImageUrl(imageUrl, title);

    if (src && isVinylProduct(title)) return <VinylMockup src={src} alt={title} />;
    if (src && isShirtProduct(title)) return <ShirtMockup src={src} alt={title} />;

    if (src) {
      return (
        <Image
          width={640}
          height={640}
          unoptimized={!src.startsWith('/')}
          src={src}
          alt={title}
          className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
        />
      );
    }

    return (
      <div className="product-card__empty">
        <ShoppingBag className="h-10 w-10 stroke-[1.25]" />
        <span>AfroNile merchandise</span>
      </div>
    );
  };

  return (
    <div className="shop-page">
      <EditorialHeader eyebrow="Objects from our world" title="Official" accent="Merch" />

      <div className="product-grid">
        {products.length === 0 ? (
          <div className="an-empty">No catalog items currently listed.</div>
        ) : (
          products.map((item) => (
            <article key={item.id} className="product-card">
              <button
                type="button"
                className="product-card__stage"
                aria-label={`View ${item.title}`}
                onClick={() => setSelectedProduct(item)}
              >
                {renderProductGraphic(item.title, item.imageUrl)}
                {item.stockQuantity <= 10 && item.stockQuantity > 0 && (
                  <span className="an-tag">Low stock</span>
                )}
                {item.stockQuantity === 0 && (
                  <span className="an-tag">
                    <AlertCircle className="h-3 w-3" /> Out of stock
                  </span>
                )}
              </button>
              <div className="product-card__info">
                <div>
                  <p className="product-card__kind">
                    {item.sku.startsWith('ALBUM_') ? 'Vinyl release' : 'Apparel & goods'}
                  </p>
                  <h3>{item.title}</h3>
                  <span className="product-card__price">{formatPrice(item.priceCents)}</span>
                </div>
                <button
                  type="button"
                  onClick={(event) => handleAddToCart(item, event)}
                  disabled={item.stockQuantity === 0}
                  className="an-btn an-btn--primary an-btn--sm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add to bag
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}
