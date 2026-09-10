'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SupportModule } from './support-module';

export function StoryRoom() {
  const show = useSearchParams().get('show') || '';
  const [story, setStory] = useState('');
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);
  const [error, setError] = useState('');
  const attempt = useRef<{ id: string; comment: string } | null>(null);
  const busy = useRef(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [tier, setTier] = useState<number | null>(null);
  const donationHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (shared && supportOpen) {
      donationHeading.current?.focus();
      donationHeading.current?.scrollIntoView({ block: 'start' });
    }
  }, [shared, supportOpen]);
  const [customAmount, setCustomAmount] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [supportComment, setSupportComment] = useState('');

  async function share(event: FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    const comment = story.trim();
    if (!comment) {
      setError('Write a little something before sharing.');
      return;
    }
    if (!attempt.current || attempt.current.comment !== comment)
      attempt.current = { id: crypto.randomUUID(), comment };
    busy.current = true;
    setSharing(true);
    setError('');
    try {
      const response = await fetch('/api/live/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...attempt.current,
          ...(show ? { eventId: show } : {}),
          publishToScreen: true,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Your story wasn’t saved. Please try again.');
      setShared(true);
      setSupportOpen(true);
      setStory('');
      attempt.current = null;
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'We couldn’t connect. Your words are still here — try again.',
      );
    } finally {
      busy.current = false;
      setSharing(false);
    }
  }

  return (
    <div className="story-room">
      <header className="story-welcome">
        <p className="chapter-label">AfroNile · Live room</p>
        <h1>{shared && supportOpen ? 'Thank you for sharing.' : 'Share your story.'}</h1>
        <p>
          {shared && supportOpen
            ? 'Your story is shared and will appear on the live screen shortly.'
            : 'A memory, a dedication, or a little love for the room.'}
        </p>
      </header>
      <div className="story-layout" hidden={shared && supportOpen}>
        <section className="story-paper" aria-label="Share your story">
          {shared ? (
            <div className="story-thanks" role="status">
              <span aria-hidden="true">✳</span>
              <h2>
                You’re part of
                <br />
                the story now.
              </h2>
              <p>Your words have been shared. They’ll appear on the live screen shortly.</p>
              <button type="button" className="story-submit" onClick={() => setShared(false)}>
                Share another moment ↗
              </button>
            </div>
          ) : (
            <form onSubmit={share}>
              <label htmlFor="fan-story">What’s on your heart?</label>
              <textarea
                id="fan-story"
                value={story}
                onChange={(event) => setStory(event.target.value)}
                maxLength={500}
                required
                disabled={sharing}
                placeholder="This song reminds me of…"
                aria-describedby="story-visibility story-length"
              />
              <div className="story-form-note">
                <span>Shared anonymously, with love.</span>
                <span id="story-length">{story.length}/500</span>
              </div>
              <p id="story-visibility">
                Your words will appear publicly on our live screen and feed.
              </p>
              {error && (
                <p role="alert" className="story-error">
                  {error}
                </p>
              )}
              <button className="story-submit" type="submit" disabled={sharing}>
                {sharing ? 'Sharing your story…' : 'Share with the room ↗'}
              </button>
              <p className="story-free">No sign-up. No payment. Just your words.</p>
            </form>
          )}
        </section>
      </div>
      <section className="story-support">
        {!shared && <p>Loving the music?</p>}
        {!(shared && supportOpen) && (
          <button
            type="button"
            aria-expanded={supportOpen}
            aria-controls="optional-support"
            onClick={() => setSupportOpen(!supportOpen)}
          >
            {supportOpen ? 'Close optional support' : 'You can also support AfroNile'} ↗
          </button>
        )}
        {supportOpen && (
          <div id="optional-support">
            <h2 ref={donationHeading} tabIndex={-1}>
              How much would you like to donate?
            </h2>
            <p>A little love for the next song. Donating is optional.</p>
            <SupportModule
              hideStory
              tiers={[5, 20, 50]}
              eventId={show}
              selectedTier={tier}
              setSelectedTier={setTier}
              customAmount={customAmount}
              setCustomAmount={setCustomAmount}
              email={email}
              setEmail={setEmail}
              phone={phone}
              setPhone={setPhone}
              comment={supportComment}
              setComment={setSupportComment}
            />
            {shared && (
              <button type="button" className="story-skip" onClick={() => setSupportOpen(false)}>
                Not now — just sharing my story
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
