'use client';

import Image from 'next/image';
import { Plus, ShoppingBag, X } from 'lucide-react';
import { useDialog } from '@/lib/hooks/use-dialog';
import { ShirtMockup, isShirtProduct } from '@/components/shared/shirt-mockup';
import { VinylMockup, isVinylProduct } from '@/components/shared/vinyl-mockup';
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
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

// A short, honest line about what the fan is buying, by kind of product.
function describe(title: string) {
  if (isVinylProduct(title))
    return 'Pressed on 12" vinyl in a gatefold sleeve. A limited run, shipped to your door.';
  if (isShirtProduct(title))
    return 'Soft black cotton tee with the AfroNile artwork on the chest. The size is in the name.';
  if (/digital|download|vault/i.test(title))
    return 'Instant access after checkout. Stream and download from your account.';
  return 'Official AfroNile merchandise, shipped to your door.';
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
  const src = resolveProductImageUrl(product.imageUrl, product.title);
  const outOfStock = product.stockQuantity <= 0;
  const lowStock = !outOfStock && product.stockQuantity <= 10;

  const addToBag = () => {
    if (outOfStock) return;
    addItem({
      id: product.id,
      title: product.title,
      priceCents: product.priceCents,
      sku: product.sku,
      type: 'MERCHANDISE',
    });
    onClose();
  };

  let art: React.ReactNode;
  if (src && isVinylProduct(product.title)) art = <VinylMockup src={src} alt={product.title} />;
  else if (src && isShirtProduct(product.title))
    art = <ShirtMockup src={src} alt={product.title} />;
  else if (src)
    art = (
      <Image
        fill
        sizes="(max-width: 768px) 100vw, 420px"
        unoptimized={!src.startsWith('/')}
        src={src}
        alt={product.title}
        className="object-contain p-8"
      />
    );
  else
    art = (
      <div className="product-card__empty">
        <ShoppingBag className="h-10 w-10 stroke-[1.25]" />
        <span>AfroNile merchandise</span>
      </div>
    );

  return (
    <div className="product-modal">
      <button
        type="button"
        aria-label="Close product details"
        className="product-modal__backdrop"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        className="product-modal__sheet"
      >
        <button type="button" onClick={onClose} className="product-modal__close" aria-label="Close">
          <X className="h-5 w-5" />
        </button>

        <div className="product-modal__stage">
          {art}
          {lowStock && (
            <span className="an-tag an-tag--warn">Only {product.stockQuantity} left</span>
          )}
          {outOfStock && <span className="an-tag">Sold out</span>}
        </div>

        <div className="product-modal__body">
          <h2 id="product-detail-title">{product.title}</h2>
          <p>{describe(product.title)}</p>
        </div>

        <div className="product-modal__buy">
          <span className="product-modal__price">{formatPrice(product.priceCents)}</span>
          <button
            type="button"
            onClick={addToBag}
            disabled={outOfStock}
            className="product-modal__add"
          >
            {outOfStock ? (
              'Sold out'
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add to bag
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
