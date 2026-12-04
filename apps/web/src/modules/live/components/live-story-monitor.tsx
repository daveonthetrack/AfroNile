'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Story {
  id: string;
  comment: string;
  createdAt: string;
  amountCents?: number;
}

const money = (cents: number) => `$${(cents / 100).toFixed(2).replace(/[.]00$/, '')}`;
export function LiveStoryMonitor() {
  const [stories, setStories] = useState<Story[]>([]);
  const [connected, setConnected] = useState(false);
  // Stories hidden from this panel: kept out of the list even before the next feed update.
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<{ id: string; text: string; canUndo: boolean } | null>(null);

  async function setHidden(id: string, hidden: boolean) {
    setHiddenIds((ids) => (hidden ? [...ids, id] : ids.filter((other) => other !== id)));
    try {
      const res = await fetch('/api/admin/stories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, hidden }),
      });
      if (!res.ok) throw new Error('Request failed');
      setNotice(
        hidden
          ? { id, text: 'Story taken off the screen.', canUndo: true }
          : { id, text: 'Story is back on the screen.', canUndo: false },
      );
    } catch {
      setHiddenIds((ids) => (hidden ? ids.filter((other) => other !== id) : [...ids, id]));
      setNotice({ id, text: 'That didn’t work. Please try again.', canUndo: false });
    }
  }
  useEffect(() => {
    const stream = new EventSource('/api/live/stream');
    stream.onmessage = (event) => {
      try {
        const payload: unknown = JSON.parse(event.data);
        if (
          !payload ||
          typeof payload !== 'object' ||
          !('comments' in payload) ||
          !Array.isArray(payload.comments)
        )
          return;
        setStories(
          payload.comments.filter((item): item is Story =>
            Boolean(
              item &&
              typeof item.id === 'string' &&
              typeof item.comment === 'string' &&
              typeof item.createdAt === 'string',
            ),
          ),
        );
        setConnected(true);
      } catch {
        setConnected(false);
      }
    };
    stream.onerror = () => setConnected(false);
    return () => stream.close();
  }, []);
  // The feed holds the latest 30 paid stories, so the total covers those.
  const visible = stories.filter((story) => !hiddenIds.includes(story.id));
  const total = visible.reduce((sum, story) => sum + (story.amountCents || 0), 0);
  return (
    <section
      className="rounded-xl border border-white/15 bg-[#191713] p-5"
      aria-label="Live fan stories"
    >
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-serif text-white">Stories from the room</h2>
          <p role="status" className="text-xs text-zinc-400 mt-2">
            {connected ? 'Live · updates automatically' : 'Connecting to the live feed…'}
          </p>
          {visible.length > 0 && (
            <p className="mt-3 text-sm text-white tabular-nums">
              {visible.length} {visible.length === 1 ? 'story' : 'stories'} · {money(total)} sent
              with them
            </p>
          )}
        </div>
        <Link
          className="text-sm text-amber-200 underline underline-offset-4"
          href="/live/screen"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open audience screen ↗
        </Link>
      </div>
      {notice && (
        <p role="status" className="mt-4 flex items-center gap-3 text-sm text-zinc-300">
          {notice.text}
          {notice.canUndo && (
            <button
              type="button"
              className="font-medium text-white underline underline-offset-4"
              onClick={() => void setHidden(notice.id, false)}
            >
              Undo
            </button>
          )}
        </p>
      )}
      <div className="mt-5 max-h-80 overflow-y-auto space-y-3">
        {visible.length ? (
          visible.map((story) => (
            <article key={story.id} className="border-t border-white/10 pt-3">
              <p className="text-sm text-zinc-100 whitespace-pre-wrap break-words">
                {story.comment}
              </p>
              <p className="mt-2 flex gap-3 text-xs text-zinc-400">
                {story.amountCents ? (
                  <span className="font-semibold text-white tabular-nums">
                    {money(story.amountCents)}
                  </span>
                ) : null}
                <time dateTime={story.createdAt}>{new Date(story.createdAt).toLocaleString()}</time>
                <button
                  type="button"
                  className="ml-auto font-medium text-zinc-300 hover:text-white"
                  onClick={() => void setHidden(story.id, true)}
                  aria-label="Hide this story from the screen"
                >
                  Hide
                </button>
              </p>
            </article>
          ))
        ) : (
          <p className="text-sm text-zinc-400">
            No paid stories yet. When a fan sends one from the live room, it shows up here and on
            the screen.
          </p>
        )}
      </div>
    </section>
  );
}
