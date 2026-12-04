'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href.split('?')[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My story at AfroNile live', url });
        return;
      } catch {
        // Dismissed or unsupported: fall back to copying the link.
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={() => void share()} className="memory__share">
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Share2 className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? 'Link copied' : 'Share your moment'}
    </button>
  );
}
