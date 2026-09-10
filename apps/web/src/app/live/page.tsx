import { pageMetadata } from '@/lib/site';
import { Suspense } from 'react';
import { StoryRoom } from '@/modules/live/components/story-room';

export default function LiveCompanionPage() {
  return (
    <Suspense fallback={<p className="p-12 pt-32">Opening the live room…</p>}>
      <StoryRoom />
    </Suspense>
  );
}

export const metadata = pageMetadata(
  'Share Your Story',
  'Share a memory, a dedication or a little love with the AfroNile live room.',
  '/live',
);
