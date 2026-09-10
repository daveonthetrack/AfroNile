'use client';
import Link from 'next/link';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="site-container py-40 text-center">
      <p className="eyebrow">A brief interruption</p>
      <h1 className="my-5 font-serif text-4xl">We couldn’t load this page.</h1>
      <p className="mb-7 text-muted-foreground">
        Please try again. If you were checking out, review your orders before making another
        payment.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <button className="button-primary" onClick={reset}>
          Try again
        </button>
        <Link className="button-outline" href="/orders">
          View orders
        </Link>
        <Link className="button-outline" href="/contact">
          Contact AfroNile
        </Link>
      </div>
    </section>
  );
}
