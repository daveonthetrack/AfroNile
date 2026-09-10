# AfroNile audit — September 8, 2026

## Baseline

Existing Next.js 14.2.35 monorepo, Prisma/PostgreSQL, Stripe Elements, artist/music/tour/shop/news/live, accounts, orders, tickets and admin retained. Working tree was clean. TypeScript passed; Vitest: 4/4 passed. Production build exited successfully but emitted database connection errors during prerender attempts. No independent lint or formatter configuration existed. Live homepage inspected in browser. No production writes or charges performed.

## Priorities before implementation

1. **Critical — payment concurrency:** fulfillment reads PENDING then updates unconditionally; competing success events can create duplicate tickets/payments/revenue. Cancellation and refund handlers likewise restore inventory without atomically claiming the state transition. Daily revenue creation races on the unique date.
2. **High — payment completeness:** checkout accepts browser-selected Stripe idempotency keys without making local order creation idempotent. Fixed 8% merchandise tax / $5 shipping and lack of stored shipping address require an approved commerce policy. Webhook event claims can survive a process crash. Partial refunds and donation reversals are incomplete; disputes only create audit entries. These require additional integration validation.
3. **High — ticket privacy/functionality:** QR images send bearer ticket hashes to an external image provider which CSP blocks. Generate QR codes locally.
4. **High — UX/accessibility:** autoplay-only YouTube iframe disables keyboard/clicks and controls. No shared footer, booking page, legal policy surfaces, global loading/error/404 recovery or skip link. Mobile navigation and custom dialogs need focus/escape handling. Cart is lost on refresh and login.
5. **Medium — content correctness:** past events appear as upcoming; missing tickets display invented $45 prices and “sold out”; artist biography ignores database copy; marketing copy makes unsupported recording claims. No confirmed booking email/newsletter provider or approved shipping/refund/legal policies.
6. **Medium — design/mobile:** tiny uppercase body/control text, repetitive glow/shimmer/pulse animations, all font families alias Inter, oversized section gaps, competing vinyl/hero focal points, inconsistent backgrounds. Existing approved hero, portraits and album artwork are available.
7. **Medium — SEO:** sitemap/robots point to afronile.com instead of afronile.live; root canonical inherited by child pages; incomplete route-specific metadata and structured data.
8. **Medium — security/operations:** JWT claims are cast without runtime shape validation; development CSP blocks eval/HMR; in-memory rate limiting is not distributed. Existing seed includes demo identities (must not run against production). Existing migration history needs deployment-state verification; do not reset/push/seed the connected database.

## Scope and verification

Implement incremental repairs in existing components. Preserve database schema and records. Record exact completed checks and remaining release blockers in DELIVERY.md. Test using read-only real content where available and isolated mocked automated payment tests; never initiate real payments, email messages or production mutations.

## Implementation outcome

Implemented the prioritized design and functional repairs. See [DELIVERY.md](DELIVERY.md) for the exact changes, 39 passing tests, final build and browser results, existing-migration verification, changed-file inventory, and remaining release requirements. No production mutations, real charges, migrations or deployment were performed.
