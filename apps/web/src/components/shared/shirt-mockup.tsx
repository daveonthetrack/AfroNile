import { getImageProps } from 'next/image';
import { useId } from 'react';

// Outline of a flat-lay crew-neck tee, drawn in a 400 × 420 box.
const TEE_PATH =
  'M166 36C140 42 112 50 88 62C66 80 42 112 28 150L66 178C72 172 78 164 82 158' +
  'C86 200 88 230 86 260C84 310 82 360 82 396Q200 406 318 396' +
  'C318 360 316 310 314 260C312 230 314 200 318 158C322 164 328 172 334 178' +
  'L372 150C358 112 334 80 312 62C288 50 260 42 234 36C222 64 178 64 166 36Z';

// Chest print area: about 55–60% of the chest width, a hand below the collar.
const PRINT = { x: 134, y: 88, w: 132, h: 194 };

// Local images go through Next's optimizer so the 3 MB source isn't sent as-is.
function printSource(src: string) {
  if (!src.startsWith('/')) return src;
  return getImageProps({ src, alt: '', width: 480, height: 704, quality: 85 }).props.src;
}

// A black tee with the product art printed on the chest, for shirt products.
export function ShirtMockup({ src, alt }: { src: string; alt: string }) {
  const id = useId().replace(/:/g, '');
  const ref = (name: string) => `url(#${id}-${name})`;
  const href = printSource(src);

  return (
    <div className="shirt-mockup" role="img" aria-label={alt}>
      <svg viewBox="0 0 400 420" className="shirt-mockup__tee" aria-hidden="true">
        <defs>
          <clipPath id={`${id}-tee`}>
            <path d={TEE_PATH} />
          </clipPath>

          {/* Fabric: warm black, a touch lighter at the shoulders. */}
          <linearGradient id={`${id}-fabric`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2522" />
            <stop offset="0.55" stopColor="#211c1a" />
            <stop offset="1" stopColor="#1a1614" />
          </linearGradient>
          {/* The flat-lay falls away into shadow at both sides. */}
          <linearGradient id={`${id}-sides`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.55" />
            <stop offset="0.24" stopColor="#000" stopOpacity="0" />
            <stop offset="0.76" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id={`${id}-sheen`} cx="0.4" cy="0.3" r="0.55">
            <stop offset="0" stopColor="#fff1e6" stopOpacity="0.09" />
            <stop offset="1" stopColor="#fff1e6" stopOpacity="0" />
          </radialGradient>

          <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`${id}-softer`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>

          {/* Cotton grain: fine monochrome noise. */}
          <filter
            id={`${id}-grain`}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
            <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" />
          </filter>

          {/* Let the ink follow the cloth a little. */}
          <filter id={`${id}-cloth`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="1"
              seed="7"
              result="warp"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale="4"
              xChannelSelector="R"
              yChannelSelector="G"
              result="warped"
            />
            {/* A white underbase makes ink on black read brighter than the file. */}
            <feComponentTransfer in="warped">
              <feFuncR type="linear" slope="1.25" intercept="0.02" />
              <feFuncG type="linear" slope="1.25" intercept="0.02" />
              <feFuncB type="linear" slope="1.25" intercept="0.02" />
            </feComponentTransfer>
          </filter>

          {/* Vignette the print so a photo dissolves into the fabric. */}
          <radialGradient id={`${id}-fade`} cx="0.5" cy="0.46" r="0.56">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.7" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
          <mask id={`${id}-print-mask`} maskUnits="userSpaceOnUse">
            <rect x={PRINT.x} y={PRINT.y} width={PRINT.w} height={PRINT.h} fill={ref('fade')} />
          </mask>
        </defs>

        {/* Shadow cast on the stage. */}
        <ellipse
          cx="200"
          cy="402"
          rx="132"
          ry="7"
          fill="#0d0a08"
          opacity="0.22"
          filter={ref('softer')}
        />

        {/* Back of the collar, seen through the neck opening. */}
        <path d="M166 36C182 24 218 24 234 36C222 58 178 58 166 36Z" fill="#0f0c0b" />
        <rect x="192" y="34" width="16" height="9" rx="1.5" fill="#b4532a" opacity="0.9" />

        {/* One group, so the grain's overlay blend has the fabric beneath it. */}
        <g clipPath={ref('tee')}>
          <path d={TEE_PATH} fill={ref('fabric')} />
          <image
            href={href}
            x={PRINT.x}
            y={PRINT.y}
            width={PRINT.w}
            height={PRINT.h}
            preserveAspectRatio="xMidYMid slice"
            mask={ref('print-mask')}
            filter={ref('cloth')}
            opacity="0.96"
          />

          {/* Light and shade go over the print, so it sits in the fabric. */}
          <rect x="0" y="0" width="400" height="420" fill={ref('sides')} />
          <rect x="0" y="0" width="400" height="420" fill={ref('sheen')} />

          <g fill="none" strokeLinecap="round" filter={ref('soft')}>
            {/* Shadows: soft folds running in from the armpits, a drag line at the hem. */}
            <g stroke="#000" strokeOpacity="0.24">
              <path d="M92 172C118 204 134 240 140 290" strokeWidth="10" />
              <path d="M310 174C288 210 274 250 270 304" strokeWidth="9" />
              <path d="M232 392C250 372 270 360 296 354" strokeWidth="6" />
              <path d="M58 132C66 146 70 158 72 172" strokeWidth="6" />
              <path d="M342 132C334 146 330 158 328 172" strokeWidth="6" />
            </g>
            {/* Highlights on the ridges beside them. */}
            <g stroke="#fff3ea" strokeOpacity="0.06">
              <path d="M104 170C132 202 150 242 158 296" strokeWidth="12" />
              <path d="M298 178C276 214 264 256 262 318" strokeWidth="10" />
              <path d="M220 388C238 366 260 352 288 344" strokeWidth="7" />
              <path d="M150 74C176 86 224 86 250 74" strokeWidth="12" />
            </g>
          </g>

          <rect
            x="0"
            y="0"
            width="400"
            height="420"
            filter={ref('grain')}
            opacity="0.16"
            style={{ mixBlendMode: 'overlay' }}
          />
        </g>

        {/* Seams and stitching. */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M88 62C98 96 96 130 82 158M312 62C302 96 304 130 318 158"
            stroke="#0b0908"
            strokeOpacity="0.7"
            strokeWidth="1.6"
          />
          <g stroke="#f4e6da" strokeOpacity="0.1" strokeWidth="0.9" strokeDasharray="2.4 2.2">
            <path d="M86 386Q200 396 314 386" />
            <path d="M33 141L69 167M367 141L331 167" />
          </g>
        </g>

        {/* Ribbed collar. */}
        <path d="M166 36C178 66 222 66 234 36" fill="none" stroke="#2f2926" strokeWidth="8" />
        <path
          d="M166 36C178 66 222 66 234 36"
          fill="none"
          stroke="#000"
          strokeOpacity="0.35"
          strokeWidth="8"
          strokeDasharray="0.8 1.8"
        />
        <path
          d="M162 38C176 72 224 72 238 38"
          fill="none"
          stroke="#0b0908"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

export const isShirtProduct = (title: string) => /\b(tee|t-shirt|shirt)\b/i.test(title);
