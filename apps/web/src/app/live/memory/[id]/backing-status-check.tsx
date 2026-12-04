'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShareButton } from '../../../../modules/live/components/share-button';

type Status = 'PAID' | 'PENDING' | 'SLOW' | 'FAILED';

interface BackingStatusCheckProps {
  contributionId: string;
  initialStatus: 'PAID' | 'PENDING' | 'FAILED';
  story: string;
}

/*
 * Where people land after sending a story. The words are about the story
 * reaching the screen, never about a transaction. Payment confirmation comes
 * from the Stripe webhook, so we poll quietly while it arrives.
 */
export function BackingStatusCheck({
  contributionId,
  initialStatus,
  story,
}: BackingStatusCheckProps) {
  const [status, setStatus] = useState<Status>(initialStatus);

  useEffect(() => {
    if (initialStatus !== 'PENDING') return;
    let attempts = 0;
    const interval = setInterval(check, 2000);
    async function check() {
      attempts++;
      try {
        const res = await fetch(`/api/live/support?contributionId=${contributionId}`);
        const data = await res.json();
        if (data.status === 'PAID') {
          setStatus('PAID');
          clearInterval(interval);
          return;
        }
      } catch {
        // Keep waiting; a network blip shouldn't end the check.
      }
      if (attempts >= 15) {
        setStatus('SLOW');
        clearInterval(interval);
      }
    }
    void check();
    return () => clearInterval(interval);
  }, [contributionId, initialStatus]);

  const copy = {
    PENDING: { live: 'Sending', title: 'Sending your story…', text: 'This only takes a moment.' },
    PAID: {
      live: 'Live',
      title: 'Your story is on its way to the screen.',
      text: 'Thank you for keeping the music live. Look up — it will appear in the room shortly.',
    },
    SLOW: {
      live: 'Almost there',
      title: 'Your story is almost there.',
      text: 'It’s taking longer than usual. If your payment went through, your story will appear on the screen on its own — no need to send it again.',
    },
    FAILED: {
      live: 'Not sent',
      title: 'Your story wasn’t sent.',
      text: 'The payment didn’t go through, so nothing was charged. Your words are worth another try.',
    },
  }[status];

  return (
    <div className="story-room">
      <div className="story-form memory" aria-live="polite">
        <p className={`story-live memory__state memory__state--${status.toLowerCase()}`}>
          <i aria-hidden="true" /> {copy.live}
        </p>
        <h1>{copy.title}</h1>
        <p className="story-done__text">{copy.text}</p>

        {story && status !== 'FAILED' && (
          <figure className="story-preview" aria-label="Your story">
            <blockquote>“{story}”</blockquote>
            <figcaption>
              <i aria-hidden="true" /> AfroNile live · from the crowd
            </figcaption>
          </figure>
        )}

        <div className="memory__actions">
          <Link href="/live" className="story-submit">
            {status === 'FAILED' ? 'Try again' : 'Share another story'}
          </Link>
          {status === 'PAID' && <ShareButton />}
        </div>
      </div>
    </div>
  );
}
