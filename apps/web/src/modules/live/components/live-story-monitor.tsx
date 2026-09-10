'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Story {
  id: string;
  comment: string;
  createdAt: string;
}
export function LiveStoryMonitor() {
  const [stories, setStories] = useState<Story[]>([]);
  const [connected, setConnected] = useState(false);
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
      <div className="mt-5 max-h-80 overflow-y-auto space-y-3">
        {stories.length ? (
          stories.map((story) => (
            <article key={story.id} className="border-t border-white/10 pt-3">
              <p className="text-sm text-zinc-100 whitespace-pre-wrap break-words">
                {story.comment}
              </p>
              <time className="block text-xs text-zinc-400 mt-2" dateTime={story.createdAt}>
                {new Date(story.createdAt).toLocaleString()}
              </time>
            </article>
          ))
        ) : (
          <p className="text-sm text-zinc-400">
            The room is listening. New stories will appear here automatically.
          </p>
        )}
      </div>
    </section>
  );
}
