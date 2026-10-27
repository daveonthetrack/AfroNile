'use client';

import React, { useState, useMemo } from 'react';
import { Sparkles, CreditCard } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js/pure';
import { Elements } from '@stripe/react-stripe-js';
import { SUPPORT_TIERS } from '../constants';
import { StripePaymentForm } from '@/modules/commerce/components/stripe-payment-form';

interface SupportModuleProps {
  tiers?: number[];
  hideStory?: boolean;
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
  setComment: (comment: string) => void;
}

export function SupportModule({
  tiers = SUPPORT_TIERS,
  hideStory = false,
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
  setComment,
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

  // Get active energy rating
  const getEnergyLevel = () => {
    if (selectedTier === 5) return 'Gentle Vibe';
    if (selectedTier === 10) return 'Deep Pulse';
    if (selectedTier === 20) return 'Sonic Storm 🔥';
    if (selectedTier === 50) return 'Nile Overload ⚡';
    if (customAmount) return 'Custom Momentum';
    return 'Calm Vibe';
  };

  return (
    <div className="space-y-6 max-w-sm mx-auto select-none text-left">
      {error && (
        <div
          role="alert"
          className="p-3 text-[11px] font-mono text-center text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl uppercase tracking-wider animate-in fade-in duration-200"
        >
          {error}
        </div>
      )}

      {/* 1. Share Your Story Card */}
      {!hideStory && (
        <div className="glass-card rounded-[2rem] p-5 space-y-3 shadow-lg hover:shadow-xl transition-all duration-300 relative group overflow-hidden border border-white/5 hover:border-primary/20">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-2xl font-bold leading-none tracking-[0.04em] text-zinc-100 uppercase md:text-3xl">
              Share Your Story
            </h2>
          </div>
          <textarea
            aria-label="Your story (optional)"
            maxLength={500}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Type here..."
            rows={3}
            className="w-full bg-transparent border-0 text-xs font-mono font-medium placeholder-zinc-650 text-white focus:outline-none resize-none uppercase"
            disabled={!!stripeClientSecret}
          />
        </div>
      )}
      {/* 2. Your details Card */}
      <div className="glass-card rounded-[2rem] p-5 space-y-3.5 shadow-lg hover:shadow-xl transition-all duration-300 border border-white/5 hover:border-primary/20">
        <h2 className="text-sm font-bold tracking-wider text-zinc-400 uppercase font-mono">
          Your details
        </h2>
        <div className="space-y-2.5">
          <label className="block text-sm text-zinc-300">
            Email address
            <input
              type="email"
              aria-label="Email address"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-10 px-4 rounded-full bg-zinc-950/60 border border-white/5 focus:border-primary focus:ring-2 focus:ring-primary/25 text-xs font-mono text-white focus:outline-none uppercase placeholder-zinc-550 transition-all duration-200"
              disabled={!!stripeClientSecret}
            />
          </label>
          <label className="block text-sm text-zinc-300">
            Phone number (optional)
            <input
              type="tel"
              aria-label="Phone number (optional)"
              autoComplete="tel"
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Your phone number"
              className="w-full h-10 px-4 rounded-full bg-zinc-950/60 border border-white/5 focus:border-primary focus:ring-2 focus:ring-primary/25 text-xs font-mono text-white focus:outline-none uppercase placeholder-zinc-550 transition-all duration-200"
              disabled={!!stripeClientSecret}
            />
          </label>
        </div>
      </div>

      {/* 3. Support Tiers Grid */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono">
            Choose your donation
          </span>
          <span className="text-[9px] font-bold text-primary uppercase tracking-widest font-mono flex items-center gap-1">
            <Sparkles className="h-3 w-3 animate-spin duration-[5000ms]" />
            <span>{getEnergyLevel()}</span>
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3 text-center">
          {tiers.map((amount) => {
            const isSelected = selectedTier === amount;
            return (
              <button
                key={amount}
                aria-pressed={isSelected}
                disabled={!!stripeClientSecret}
                onClick={() => {
                  setSelectedTier(amount);
                  setCustomOpen(false);
                  setCustomAmount('');
                  setError(null);
                }}
                className={`h-20 rounded-2xl flex flex-col justify-center items-center border transition-all duration-300 relative ${
                  isSelected
                    ? 'bg-white border-white text-black scale-105 shadow-[0_8px_20px_-4px_rgba(212,175,55,0.3)] ring-2 ring-primary z-10'
                    : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:border-white/25 hover:scale-102 hover:text-white disabled:opacity-50'
                }`}
              >
                <span className="text-base font-black font-mono tracking-tight">${amount}</span>
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={customOpen}
            disabled={!!stripeClientSecret}
            onClick={() => {
              setCustomOpen(true);
              setSelectedTier(null);
              setError(null);
            }}
            className={`h-20 rounded-2xl border text-sm font-semibold ${customOpen ? 'bg-white text-black border-white' : 'bg-zinc-900/40 text-zinc-300 border-white/10'}`}
          >
            Other
          </button>
        </div>
      </div>

      {/* Custom Amount Form */}
      {customOpen && (
        <div className="relative group">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 font-mono">
            $
          </span>
          <input
            type="number"
            aria-label="Custom support amount in US dollars"
            min="0.50"
            max="1000"
            step="0.01"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedTier(null);
              setError(null);
            }}
            disabled={!!stripeClientSecret}
            placeholder="OR ENTER CUSTOM AMOUNT..."
            className="w-full h-10 pl-7 pr-4 rounded-xl bg-zinc-900/50 border border-white/5 focus:border-primary/50 text-[10px] text-white focus:outline-none transition-all font-mono uppercase group-hover:border-white/10 disabled:opacity-50"
          />
        </div>
      )}

      {/* Single Contribute Trigger */}
      <div className="pt-3">
        <button
          onClick={handleSupportSubmit}
          disabled={loading || !!stripeClientSecret}
          className="w-full h-12 bg-primary hover:bg-primary/95 text-white rounded-full font-bold text-xs uppercase tracking-wider transition-all active:scale-98 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-300">
                Preparing payment...
              </span>
            </div>
          ) : (
            <>
              <CreditCard className="h-4 w-4" />
              <span>Continue to payment</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable Embedded Stripe Form */}
      {stripeClientSecret && contributionId && (
        <div
          id="support-payment"
          className="bg-zinc-950/65 border border-white/5 rounded-3xl p-4 md:p-6 shadow-2xl relative animate-in slide-in-from-top duration-500 mt-6"
        >
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret: stripeClientSecret,
              appearance: { theme: 'night', variables: { colorPrimary: '#c98b57' } },
            }}
          >
            <StripePaymentForm
              clientSecret={stripeClientSecret}
              returnUrl={`/live/memory/${contributionId}`}
              submitLabel="Pay support"
            />
          </Elements>
        </div>
      )}
    </div>
  );
}
