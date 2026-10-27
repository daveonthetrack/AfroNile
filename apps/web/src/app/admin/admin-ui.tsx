'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Shared dark-theme surface tokens for the admin console */
export const adminSurfaceClass =
  'admin-surface rounded-xl border border-white/[0.08] bg-[#141210] shadow-lg shadow-black/25';

export const adminInputClass =
  'h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition';

export const adminSelectClass =
  'h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-sm text-zinc-200 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition cursor-pointer';

export const adminTableHeadClass =
  'border-b border-white/[0.08] bg-[#0c0a09]/80 text-[11px] font-semibold uppercase tracking-wide text-zinc-500';

export const adminTableRowClass =
  'border-b border-white/[0.04] text-sm text-zinc-300 transition-colors hover:bg-white/[0.03] cursor-pointer';

export const adminTableFooterClass =
  'flex items-center justify-between border-t border-white/[0.06] bg-[#0c0a09]/60 p-4';

type AdminButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const adminButtonVariants: Record<AdminButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary/90 border border-primary/30 shadow-sm shadow-primary/10',
  secondary:
    'border border-white/[0.08] bg-[#141210] text-zinc-300 hover:border-white/[0.14] hover:text-white',
  ghost:
    'border border-transparent text-zinc-400 hover:border-white/[0.08] hover:bg-white/[0.04] hover:text-white',
  danger:
    'border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200',
};

export function AdminButton({
  variant = 'secondary',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: AdminButtonVariant }) {
  return (
    <button
      className={cn(
        'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        adminButtonVariants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminFieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-medium uppercase tracking-wide text-zinc-500">
      {children}
    </label>
  );
}

export function AdminInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(adminInputClass, props.className)} {...props} />;
}

export function AdminSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(adminSelectClass, props.className)} {...props} />;
}

export function AdminModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className={cn(adminSurfaceClass, 'w-full max-w-md animate-in zoom-in-95 p-6 duration-200')}
      >
        <div className="mb-5 flex items-center justify-between border-b border-white/[0.06] pb-4">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AdminDrawerShell({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div
        className={cn(
          adminSurfaceClass,
          'flex h-full w-full max-w-lg flex-col rounded-none border-l border-white/[0.08] p-0 shadow-2xl animate-in slide-in-from-right duration-300',
        )}
      >
        <div className="flex items-start justify-between border-b border-white/[0.06] px-6 py-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-primary">{title}</p>
            {subtitle ? (
              <p className="mt-1 font-mono text-xs text-zinc-400 select-all">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
            aria-label="Close panel"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <div className="border-t border-white/[0.06] px-6 py-4">{footer}</div> : null}
      </div>
    </div>
  );
}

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
    <div className={cn(adminSurfaceClass, 'admin-stat p-5')}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</p>
          {hint ? <div className="pt-1 text-xs text-zinc-500">{hint}</div> : null}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
            iconBgClass,
          )}
        >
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
    <section className={cn(adminSurfaceClass, className)}>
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
    <div className="rounded-lg border border-dashed border-white/[0.1] bg-[#0c0a09]/60 px-6 py-10 text-center text-sm text-zinc-500">
      {message}
    </div>
  );
}

export function AdminTableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(adminSurfaceClass, 'overflow-hidden p-0')}>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function AdminFilterBar({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        adminSurfaceClass,
        'flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between',
      )}
    >
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          {subtitle ?? 'Manage'}
        </p>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}

export interface TrendPoint {
  date: string;
  sales: number;
  donations: number;
}

function shortDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Sales and contributions on one chart, with a hover readout per day. */
export function TrendChart({
  points,
  format,
}: {
  points: TrendPoint[];
  format: (cents: number) => string;
}) {
  const [hover, setHover] = React.useState<number | null>(null);

  if (points.length === 0) {
    return <AdminEmptyState message="No sales or contributions in the last 30 days." />;
  }

  const width = 640;
  const height = 240;
  const top = 18;
  const bottom = 28;
  const max = Math.max(1000, ...points.map((p) => Math.max(p.sales, p.donations)));
  const x = (i: number) => (points.length === 1 ? width / 2 : (i / (points.length - 1)) * width);
  const y = (v: number) => top + (1 - v / max) * (height - top - bottom);
  const line = (key: 'sales' | 'donations') =>
    points.map((p, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ');
  const baseline = height - bottom;
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const active = hover === null ? null : points[hover];

  return (
    <div className="admin-chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily sales and contributions">
        <defs>
          <linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--admin-clay)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--admin-clay)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line
              x1="0"
              x2={width}
              y1={y(max * t)}
              y2={y(max * t)}
              className={t === 0 ? 'admin-chart__base' : 'admin-chart__grid'}
            />
            {t > 0 && (
              <text x="4" y={y(max * t) - 5} className="admin-chart__axis">
                {format(Math.round(max * t))}
              </text>
            )}
          </g>
        ))}
        <path
          d={`${line('sales')} L ${x(points.length - 1)} ${baseline} L ${x(0)} ${baseline} Z`}
          fill="url(#adminSalesFill)"
        />
        <path d={line('donations')} className="admin-chart__line admin-chart__line--gold" />
        <path d={line('sales')} className="admin-chart__line" />
        {points.map((p, i) =>
          (i % labelEvery === 0 && points.length - 1 - i >= labelEvery / 2) ||
          i === points.length - 1 ? (
            <text
              key={p.date}
              x={x(i)}
              y={height - 8}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
              className="admin-chart__axis"
            >
              {shortDate(p.date)}
            </text>
          ) : null,
        )}
        {hover !== null && active && (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={top}
              y2={baseline}
              className="admin-chart__cursor"
            />
            <circle cx={x(hover)} cy={y(active.sales)} r="4" className="admin-chart__dot" />
            <circle
              cx={x(hover)}
              cy={y(active.donations)}
              r="4"
              className="admin-chart__dot admin-chart__dot--gold"
            />
          </g>
        )}
        {points.map((p, i) => (
          <rect
            key={`hit-${p.date}`}
            x={x(i) - width / points.length / 2}
            y="0"
            width={width / points.length}
            height={height}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>
      {active && hover !== null && (
        <div
          className="admin-chart__tip"
          style={{ left: `${(x(hover) / width) * 100}%` }}
          data-edge={
            hover > points.length * 0.7 ? 'right' : hover < points.length * 0.3 ? 'left' : undefined
          }
        >
          <strong>{shortDate(active.date)}</strong>
          <span>
            <i className="admin-key" /> Sales {format(active.sales)}
          </span>
          <span>
            <i className="admin-key admin-key--gold" /> Contributions {format(active.donations)}
          </span>
        </div>
      )}
    </div>
  );
}
