import Image from 'next/image';

// A black tee with the product art printed on the chest, for shirt products.
export function ShirtMockup({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="shirt-mockup" role="img" aria-label={alt}>
      <svg viewBox="0 0 200 200" className="shirt-mockup__tee" aria-hidden="true">
        <defs>
          <linearGradient id="tee-shade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a2320" />
            <stop offset="1" stopColor="#120e0c" />
          </linearGradient>
        </defs>
        <path
          d="M72 18c6 9 16 14 28 14s22-5 28-14l40 16 24 42-30 14-10-18v110H48V72L38 90 8 76l24-42z"
          fill="url(#tee-shade)"
        />
        <path d="M72 18c6 9 16 14 28 14s22-5 28-14" fill="none" stroke="#3a312c" strokeWidth="4" />
        <path d="M48 72v-4M152 72v-4" stroke="#0b0908" strokeWidth="2" />
      </svg>
      <div className="shirt-mockup__print">
        <Image src={src} alt="" fill sizes="140px" unoptimized={!src.startsWith('/')} />
      </div>
    </div>
  );
}

export const isShirtProduct = (title: string) => /\b(tee|t-shirt|shirt)\b/i.test(title);
