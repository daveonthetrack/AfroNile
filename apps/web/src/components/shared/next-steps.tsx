import Link from 'next/link';

/**
 * The "listen / buy / go deeper" links that end every track page, guide and article,
 * so each one always leads somewhere to listen, shop or see a show.
 */
export function NextSteps({
  guide = 'ethiopian',
  showTour = true,
}: {
  guide?: 'ethiopian' | 'east-african' | 'none';
  showTour?: boolean;
}) {
  return (
    <aside className="next-steps" aria-label="Keep listening">
      <div>
        <p className="an-eyebrow">THE NEW WAVE</p>
        <h2 className="tt">
          <span className="tt__small">Hear it.</span>
          <span className="tt__big">Own it.</span>
        </h2>
      </div>
      <div className="next-steps__links">
        <Link className="an-btn an-btn--light" href="/music">
          Stream THE NEW WAVE
        </Link>
        <Link className="an-btn an-btn--secondary" href="/shop">
          Get it on vinyl
        </Link>
        {showTour && (
          <Link className="an-btn an-btn--secondary" href="/tour">
            See AfroNile live
          </Link>
        )}
      </div>
      {guide !== 'none' && (
        <p className="next-steps__more">
          Go deeper:{' '}
          {guide === 'ethiopian' ? (
            <Link href="/ethiopian-music">our guide to Ethiopian music</Link>
          ) : (
            <Link href="/east-african-music">East African music, country by country</Link>
          )}
        </p>
      )}
    </aside>
  );
}
