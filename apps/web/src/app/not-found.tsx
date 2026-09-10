import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="site-container py-40 text-center">
      <p className="eyebrow">404 · A little offbeat</p>
      <h1 className="my-5 font-serif text-4xl">This page isn’t here.</h1>
      <p className="mb-8 text-muted-foreground">Let’s get you back to the music.</p>
      <Link href="/" className="button-primary">
        Back to AfroNile
      </Link>
    </div>
  );
}
