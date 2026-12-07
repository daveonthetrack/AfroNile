import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { resolveProductImageUrl } from '@/lib/product-image';
import { ShirtMockup, isShirtProduct } from './shirt-mockup';
import { VinylMockup, isVinylProduct } from './vinyl-mockup';

// The product picture exactly as fans see it: vinyl and tees as mockups,
// everything else as its photo. Fills its (relative, sized) parent.
export function ProductArt({ title, imageUrl }: { title: string; imageUrl: string | null }) {
  const src = resolveProductImageUrl(imageUrl, title);
  if (src && isVinylProduct(title)) return <VinylMockup src={src} alt={title} />;
  if (src && isShirtProduct(title)) return <ShirtMockup src={src} alt={title} />;
  if (src)
    return (
      <Image
        fill
        sizes="240px"
        unoptimized={!src.startsWith('/')}
        src={src}
        alt={title}
        className="object-contain p-[8%]"
      />
    );
  return (
    <div className="grid h-full w-full place-items-center text-[#8a7c6f]">
      <ShoppingBag className="h-1/3 w-1/3 stroke-[1.25]" aria-label={title} />
    </div>
  );
}
