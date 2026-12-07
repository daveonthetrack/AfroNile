import Image from 'next/image';

// A record half out of its sleeve, for vinyl products. The sleeve and the
// record label both use the product's cover art.
export function VinylMockup({ src, alt }: { src: string; alt: string }) {
  const remote = !src.startsWith('/');
  return (
    <div className="vinyl-mockup" role="img" aria-label={alt}>
      <div className="vinyl-mockup__record" aria-hidden="true">
        <div className="vinyl-mockup__label">
          <Image src={src} alt="" fill sizes="120px" unoptimized={remote} />
        </div>
      </div>
      <div className="vinyl-mockup__sleeve">
        <Image src={src} alt="" fill sizes="(max-width: 768px) 60vw, 320px" unoptimized={remote} />
      </div>
    </div>
  );
}

export const isVinylProduct = (title: string) => /vinyl|\bLP\b/i.test(title);
