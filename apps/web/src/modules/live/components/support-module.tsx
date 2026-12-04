'use client';

import React, { useState, useMemo } from 'react';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadStripe } from '@stripe/stripe-js/pure';
import { Elements } from '@stripe/react-stripe-js';
import { SUPPORT_TIERS } from '../constants';
import { StripePaymentForm } from '@/modules/commerce/components/stripe-payment-form';

interface SupportModuleProps {
  tiers?: number[];
  eventId: string;
  selectedTier: number | null;
  setSelectedTier: (tier: number | null) => void;
  customAmount: string;
  setCustomAmount: (amount: string) => void;
  email: string;
  setEmail: (email: string) => void;
  phone: string;
  setPhone: (phone: string) => void;
  comment: string;
  /** Kept for callers; the story is shared separately in the live room. */
  setComment?: (comment: string) => void;
}

export function SupportModule({
  tiers = SUPPORT_TIERS,
  eventId,
  selectedTier,
  setSelectedTier,
  customAmount,
  setCustomAmount,
  email,
  setEmail,
  phone,
  setPhone,
  comment,
}: SupportModuleProps) {
  const stripePromise = useMemo(() => {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    return key ? loadStripe(key) : null;
  }, []);
  const [loading, setLoading] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stripe Embedded states
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [contributionId, setContributionId] = useState<string | null>(null);

  const handleSupportSubmit = async () => {
    setError(null);
    if (!stripePromise) {
      setError('Payments are temporarily unavailable. Please try again later.');
      return;
    }
    let finalAmountCents = 0;

    if (selectedTier !== null) {
      finalAmountCents = selectedTier * 100;
    } else {
      const parsedCustom = parseFloat(customAmount);
      if (isNaN(parsedCustom) || parsedCustom <= 0) {
        setError('Please select or enter support amount first.');
        return;
      }
      finalAmountCents = Math.round(parsedCustom * 100);
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter your email address for your receipt.');
      return;
    }

    setLoading(true);

    try {
      const trimmedPhone = phone.trim();
      const payload = {
        amountCents: finalAmountCents,
        ...(eventId ? { eventId } : {}),
        email: email.trim(),
        phone: trimmedPhone || null,
        comment: comment.trim() || null,
      };

      const res = await fetch('/api/live/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to submit backing.');
      }

      if (data.clientSecret) {
        setStripeClientSecret(data.clientSecret);
        setContributionId(data.contributionId);
        setTimeout(() => {
          document
            .getElementById('support-payment')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
      } else {
        throw new Error('Payment session could not be initialized.');
      }
    } catch (err) {
      console.error('Support backing failed:', err);
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const amountLabel =
    selectedTier !== null
      ? `$${selectedTier}`
      : customAmount && parseFloat(customAmount) > 0
        ? `$${parseFloat(customAmount).toFixed(2).replace(/\.00$/, '')}`
        : null;
  const locked = !!stripeClientSecret;

  return (
    <div className="support">
      <fieldset className="support__step" disabled={locked}>
        <legend>Amount</legend>
        <div className="support__amounts">
          {tiers.map((amount) => {
            const isSelected = selectedTier === amount;
            return (
              <button
                key={amount}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedTier(amount);
                  setCustomOpen(false);
                  setCustomAmount('');
                  setError(null);
                }}
                className={cn('support__amount', isSelected && 'is-selected')}
              >
                ${amount}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={customOpen}
            onClick={() => {
              setCustomOpen(true);
              setSelectedTier(null);
              setError(null);
            }}
            className={cn('support__amount', customOpen && 'is-selected')}
          >
            Other
          </button>
        </div>
        {customOpen && (
          <label className="support__field support__custom">
            <span className="sr-only">Custom amount in US dollars</span>
            <span aria-hidden="true" className="support__currency">
              $
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0.50"
              max="1000"
              step="0.01"
              value={customAmount}
              onChange={(e) => {
                setCustomAmount(e.target.value);
                setSelectedTier(null);
                setError(null);
              }}
              placeholder="Enter an amount"
            />
          </label>
        )}
      </fieldset>

      <fieldset className="support__step" disabled={locked}>
        <legend className="sr-only">Your details</legend>
        <label className="support__field">
          <span>Email for your receipt</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className="support__field">
          <span>
            Phone <em>optional</em>
          </span>
          <input
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
          />
        </label>
      </fieldset>

      {error && (
        <p role="alert" className="support__error">
          {error}
        </p>
      )}

      {!locked && (
        <button
          type="button"
          onClick={handleSupportSubmit}
          disabled={loading}
          className="story-submit"
        >
          {loading
            ? 'Preparing secure payment…'
            : amountLabel
              ? `Continue with ${amountLabel}`
              : 'Continue to payment'}
        </button>
      )}
      <p className="support__secure">
        <Lock className="h-3 w-3" aria-hidden="true" /> Secure payment by Stripe
      </p>

      {stripeClientSecret && contributionId && (
        <div id="support-payment" className="support__payment">
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret: stripeClientSecret,
              appearance: {
                theme: 'night',
                variables: {
                  colorPrimary: '#b5532d',
                  colorBackground: '#1a1512',
                  colorText: '#f6efe5',
                  borderRadius: '12px',
                  fontFamily: 'Inter, system-ui, sans-serif',
                },
              },
            }}
          >
            <StripePaymentForm
              clientSecret={stripeClientSecret}
              returnUrl={`/live/memory/${contributionId}`}
              submitLabel={amountLabel ? `Donate ${amountLabel}` : 'Donate'}
            />
          </Elements>
        </div>
      )}
    </div>
  );
}
