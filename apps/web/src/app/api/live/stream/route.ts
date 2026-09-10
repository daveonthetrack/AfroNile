import { NextRequest } from 'next/server';
import { readLiveStories } from '@/lib/live-stories';
import { readLiveStatus } from '@/lib/live-status';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const customReadable = new ReadableStream({
    async start(controller) {
      let sending = false;
      const sendUpdate = async () => {
        if (sending || req.signal.aborted) return;
        sending = true;
        try {
          // Fetch comments
          const comments = await readLiveStories();

          const liveStatus = await readLiveStatus();
          const payload = { comments, liveStatus };
          if (req.signal.aborted) return;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch (err) {
          console.error('SSE data fetch failed:', err);
        } finally {
          sending = false;
        }
      };

      // Send first event immediately
      await sendUpdate();

      // Poll database every 5 seconds and push update to active clients
      const interval = setInterval(async () => {
        await sendUpdate();
      }, 5000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(customReadable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
