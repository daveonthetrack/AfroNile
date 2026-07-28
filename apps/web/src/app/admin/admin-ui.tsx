'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accentClass = 'text-primary',
  iconBgClass = 'bg-primary/10 border-primary/20',
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  accentClass?: string;
  iconBgClass?: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#12100e] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</p>
          {hint ? <div className="pt-1 text-xs text-zinc-500">{hint}</div> : null}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border', iconBgClass)}>
          <Icon className={cn('h-4 w-4', accentClass)} />
        </div>
      </div>
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-xl border border-white/[0.06] bg-[#12100e] shadow-sm', className)}>
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {description ? <p className="mt-1 text-xs text-zinc-500">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-white/[0.08] bg-black/20 px-6 py-10 text-center text-sm text-zinc-500">
      {message}
    </div>
  );
}

export function AdminTableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#12100e] shadow-sm">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export const adminTableHeadClass =
  'border-b border-white/[0.06] bg-black/30 text-[11px] font-semibold uppercase tracking-wide text-zinc-500';

export const adminTableRowClass =
  'border-b border-white/[0.04] text-sm text-zinc-300 transition hover:bg-white/[0.02]';
