'use client';
import { FormEvent, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js/pure';
import {
  Elements,
  ExpressCheckoutElement,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import type { StripeExpressCheckoutElementConfirmEvent } from '@stripe/stripe-js';
import { cn } from '@/lib/utils';

/*
 * The live room is one gesture: write a story, send it to the big screen.
 * The amount is framed as the love sent with the story, never as a price.
 * Step 1 asks only for words; step 2 shows the story as it will appear on
 * screen, then the gift and checkout. Payment is created only on Send.
 */

const GIFTS = [5, 10, 20];
const DEFAULT_GIFT = 10;
const MAX_STORY = 500;

const appearance = {
  theme: 'night' as const,
  variables: {
    colorPrimary: '#b5532d',
    colorBackground: '#1a1512',
    colorText: '#f6efe5',
    colorTextSecondary: '#b3a594',
    colorDanger: '#e5604a',
    borderRadius: '14px',
    fontFamily: 'Inter, system-ui, sans-serif',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { border: '0', boxShadow: 'none', padding: '14px' },
    '.Input:focus': { boxShadow: '0 0 0 1px #f0b978' },
    '.Tab': { border: '0', boxShadow: 'none', backgroundColor: '#1a1512' },
    '.Label': { color: '#b3a594', fontWeight: '400' },
  },
};

export function StoryRoom() {
  const show = useSearchParams().get('show') || '';
  const [step, setStep] = useState<'write' | 'send'>('write');
  const [story, setStory] = useState('');
  const [gift, setGift] = useState<number | null>(DEFAULT_GIFT);
  const [custom, setCustom] = useState('');
  const textRef = useRef<HTMLTextAreaElement>(null);

  const stripePromise = useMemo(() => {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    return key ? loadStripe(key) : null;
  }, []);

  const customDollars = parseFloat(custom);
  const amountCents =
    gift !== null
      ? gift * 100
      : Number.isFinite(customDollars)
        ? Math.round(customDollars * 100)
        : 0;
  const validAmount = amountCents >= 50 && amountCents <= 100000;

  function next(event: FormEvent) {
    event.preventDefault();
    if (!story.trim()) {
      textRef.current?.focus();
      return;
    }
    setStep('send');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="story-room">
      {step === 'write' ? (
        <form className="story-form" onSubmit={next}>
          <p className="story-live">
            <i aria-hidden="true" /> Live
          </p>
          <h1>
            <label htmlFor="fan-story">Share your story.</label>
          </h1>
          <textarea
            id="fan-story"
            ref={textRef}
            value={story}
            onChange={(event) => setStory(event.target.value)}
            maxLength={MAX_STORY}
            required
            autoFocus
            placeholder="This song reminds me of…"
            aria-describedby="story-visibility"
          />
          <p className="story-note">
            <span id="story-visibility">Shown anonymously on the big screen.</span>
            {story.length > 0 && (
              <span aria-hidden="true">
                {story.length}/{MAX_STORY}
              </span>
            )}
          </p>
          <button className="story-submit" type="submit" disabled={!story.trim()}>
            Continue
          </button>
        </form>
      ) : (
        <div className="story-form">
          <button type="button" className="story-back" onClick={() => setStep('write')}>
            <ArrowLeft className="h-4 w-4" /> Edit story
          </button>
          <h1>Send it to the screen.</h1>

          <figure className="story-preview" aria-label="Your story as it will appear on screen">
            <blockquote>“{story.trim()}”</blockquote>
            <figcaption>
              <i aria-hidden="true" /> AfroNile live · from the crowd
            </figcaption>
          </figure>

          <fieldset className="gift">
            <legend>Send it with love</legend>
            <div className="gift__options">
              {GIFTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={gift === amount}
                  className={cn('gift__option', gift === amount && 'is-selected')}
                  onClick={() => {
                    setGift(amount);
                    setCustom('');
                  }}
                >
                  ${amount}
                  {amount === DEFAULT_GIFT && <small>Most sent</small>}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={gift === null}
                className={cn('gift__option', gift === null && 'is-selected')}
                onClick={() => setGift(null)}
              >
                Other
              </button>
            </div>
            {gift === null && (
              <label className="gift__custom">
                <span aria-hidden="true">$</span>
                <span className="sr-only">Amount in US dollars</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.50"
                  max="1000"
                  step="0.01"
                  value={custom}
                  autoFocus
                  onChange={(event) => setCustom(event.target.value)}
                  placeholder="Your amount"
                />
              </label>
            )}
            <p className="gift__why">Every story keeps the music live.</p>
          </fieldset>

          {stripePromise ? (
            <Elements
              stripe={stripePromise}
              options={{
                mode: 'payment',
                currency: 'usd',
                amount: validAmount ? amountCents : 1000,
                paymentMethodTypes: ['card'],
                appearance,
              }}
            >
              <SendForm
                story={story.trim()}
                eventId={show}
                amountCents={amountCents}
                validAmount={validAmount}
              />
            </Elements>
          ) : (
            <p role="alert" className="story-error">
              Sending stories is unavailable right now. Please try again in a moment.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function SendForm({
  story,
  eventId,
  amountCents,
  validAmount,
}: {
  story: string;
  eventId: string;
  amountCents: number;
  validAmount: boolean;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  // null until Stripe reports which wallets this device can use.
  const [walletReady, setWalletReady] = useState<boolean | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const busy = useRef(false);
  const showCard = cardOpen || walletReady === false;
  const label = validAmount ? `$${(amountCents / 100).toFixed(2).replace(/\.00$/, '')}` : '';

  async function send(wallet?: StripeExpressCheckoutElementConfirmEvent) {
    const walletEmail = wallet?.billingDetails?.email;
    if (!stripe || !elements || busy.current) return;
    const receiptEmail = (walletEmail || email).trim();
    if (!validAmount) {
      setError('Choose an amount between $0.50 and $1,000.');
      return;
    }
    if (!receiptEmail.includes('@')) {
      setError('Add your email so we can send your keepsake.');
      return;
    }
    busy.current = true;
    setSending(true);
    setError('');
    try {
      const { error: submitError } = await elements.submit();
      if (submitError) throw new Error(submitError.message || 'Please check your card details.');

      const res = await fetch('/api/live/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents,
          email: receiptEmail,
          comment: story,
          ...(eventId ? { eventId } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.clientSecret || !data.contributionId)
        throw new Error(data.message || 'We couldn’t send your story. Please try again.');

      const returnUrl = `/live/memory/${data.contributionId}`;
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: data.clientSecret,
        confirmParams: {
          return_url: new URL(returnUrl, window.location.origin).href,
          receipt_email: receiptEmail,
          payment_method_data: { billing_details: { email: receiptEmail } },
        },
        redirect: 'if_required',
      });
      if (confirmError) throw new Error(confirmError.message || 'Your card wasn’t accepted.');
      if (paymentIntent && ['succeeded', 'processing'].includes(paymentIntent.status)) {
        window.location.assign(returnUrl);
        return;
      }
      throw new Error('Your story is still sending. Please wait a moment and try again.');
    } catch (err) {
      wallet?.paymentFailed({ reason: 'fail' });
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      busy.current = false;
      setSending(false);
    }
  }

  return (
    <form
      className="send"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      {/* Apple Pay first: one tap, no typing. Cards sit behind a quiet link. */}
      <div className={cn('send__wallet', walletReady === false && 'is-hidden')}>
        <ExpressCheckoutElement
          options={{
            emailRequired: true,
            paymentMethods: { applePay: 'always', googlePay: 'auto', link: 'never' },
            buttonType: { applePay: 'plain', googlePay: 'plain' },
            buttonTheme: { applePay: 'white', googlePay: 'white' },
            buttonHeight: 54,
            layout: { maxColumns: 1, overflow: 'never' },
          }}
          onReady={({ availablePaymentMethods }) =>
            setWalletReady(Boolean(availablePaymentMethods))
          }
          onClick={(event) => {
            if (!validAmount) {
              setError('Choose an amount between $0.50 and $1,000.');
              return;
            }
            setError('');
            event.resolve({
              lineItems: [{ name: 'Your story on the big screen', amount: amountCents }],
            });
          }}
          onConfirm={(event) => void send(event)}
        />
      </div>

      {walletReady && (
        <button
          type="button"
          className="send__alt"
          aria-expanded={cardOpen}
          onClick={() => setCardOpen((open) => !open)}
        >
          {cardOpen ? 'Hide card details' : 'Pay with card instead'}
        </button>
      )}

      {showCard && (
        <>
          <label className="send__field">
            <span>Email for your keepsake</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <PaymentElement
            options={{
              layout: 'tabs',
              wallets: { applePay: 'never', googlePay: 'never', link: 'never' },
              fields: { billingDetails: { email: 'never' } },
            }}
          />
        </>
      )}

      {error && (
        <p role="alert" className="story-error">
          {error}
        </p>
      )}

      {showCard && (
        <button className="story-submit" type="submit" disabled={sending || !stripe}>
          {sending ? 'Sending to the screen…' : `Send to the screen${label ? ` · ${label}` : ''}`}
        </button>
      )}
      {sending && !showCard && <p className="send__status">Sending to the screen…</p>}
      <p className="send__secure">
        <Lock className="h-3 w-3" aria-hidden="true" /> Secure checkout by Stripe
      </p>
    </form>
  );
}
