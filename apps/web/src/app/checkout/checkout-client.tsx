'use client';

import React, { useMemo } from 'react';
import { useCartStore } from '@/modules/commerce/hooks/useCartStore';
import { loadStripe } from '@stripe/stripe-js/pure';
import { Elements } from '@stripe/react-stripe-js';
import { ArrowLeft, ShieldCheck, Ticket as TicketIcon, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { StripePaymentForm } from '@/modules/commerce/components/stripe-payment-form';

interface CheckoutClientProps {
  clientSecret: string;
  publishableKey: string;
  orderId: string;
  paymentIntentId: string;
  summary: {
    totalCents: number;
    shippingCents: number;
    taxCents: number;
    needsShipping: boolean;
    items: { title: string; quantity: number; unitPriceCents: number }[];
  };
}

export function CheckoutClient({
  clientSecret,
  publishableKey,
  orderId,
  paymentIntentId,
  summary,
}: CheckoutClientProps) {
  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey],
  );
  const money = (cents: number) =>
    (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  if (!stripePromise)
    return (
      <p role="alert">
        Checkout is currently unavailable. Please contact AfroNile before attempting payment.
      </p>
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start select-none pt-12 text-left">
      <h1 className="lg:col-span-12 font-serif text-4xl">Your checkout</h1>
      {/* Checkout form container */}
      <div className="lg:col-span-8 space-y-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-widest text-zinc-500 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to shop</span>
        </Link>

        <div className="glass-card rounded-[2.5rem] p-6 md:p-8 shadow-2xl relative min-h-[450px] flex flex-col justify-center overflow-hidden">
          {/* Backglow decor */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-primary/5 blur-[90px] pointer-events-none" />

          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: { theme: 'night', variables: { colorPrimary: '#d9ad7b' } },
            }}
          >
            <StripePaymentForm
              needsShipping={summary.needsShipping}
              onSuccess={() => {
                useCartStore.getState().clearCart();
                sessionStorage.removeItem('afronile-checkout-attempt');
              }}
              clientSecret={clientSecret}
              returnUrl={`/api/checkout/success?payment_intent=${encodeURIComponent(paymentIntentId)}&order_id=${encodeURIComponent(orderId)}`}
              submitLabel={`Pay ${money(summary.totalCents)}`}
            />
          </Elements>
        </div>
      </div>

      {/* Sidebar Details */}
      <div className="lg:col-span-4 space-y-8 glass-card p-6 md:p-8 rounded-[2.5rem]">
        <section className="space-y-4" aria-label="Order summary">
          <h2 className="font-serif text-2xl">Order summary</h2>
          {summary.items.map((item, index) => (
            <div key={index} className="flex justify-between gap-4 text-sm">
              <span>
                {item.quantity} × {item.title}
              </span>
              <span>{money(item.quantity * item.unitPriceCents)}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm">
            <span>Shipping</span>
            <span>{money(summary.shippingCents)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax</span>
            <span>{money(summary.taxCents)}</span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-4 font-semibold">
            <span>Total</span>
            <span>{money(summary.totalCents)}</span>
          </div>
        </section>
        <div className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-white tracking-wide flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" />
            <span>Secure payment</span>
          </h2>
          <p className="text-xs text-zinc-450 leading-relaxed font-light">
            Your credentials and card details are encrypted and securely processed directly on-site
            via Stripe.
          </p>
        </div>

        <div className="border-t border-white/5 pt-6 space-y-6">
          <h3 className="text-[9px] font-bold text-zinc-550 uppercase tracking-widest font-mono">
            Fulfillment Rules
          </h3>

          <div className="space-y-5">
            <div className="flex gap-4">
              <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary">
                <TicketIcon className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                  Digital Access Tickets
                </h4>
                <p className="text-[10px] text-zinc-450 leading-relaxed">
                  Available once payment is verified. View your QR codes on your dashboard under{' '}
                  <span className="font-semibold text-white">My Tickets</span> to scan at entry.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                  Physical merchandise
                </h4>
                <p className="text-[10px] text-zinc-450 leading-relaxed">
                  Check your account for order updates. Contact AfroNile to confirm delivery
                  arrangements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
