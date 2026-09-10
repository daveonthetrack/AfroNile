'use client';

import React from 'react';
import { Compass } from 'lucide-react';

export function JourneyProgress({ current = 0, total = 0 }: { current?: number; total?: number }) {
  const momentum = total > 0 ? Math.min(100, Math.max(0, (current / total) * 100)) : 0;

  return (
    <div className="glass-card p-6 rounded-[2rem] space-y-6 shadow-xl select-none">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Compass className="h-4.5 w-4.5 text-primary" />
            <span>Setlist progress</span>
          </h3>
          <p className="text-xs text-zinc-500 font-light">
            Progress follows the confirmed live setlist.
          </p>
        </div>
        <span className="text-[10px] font-mono font-bold text-zinc-500 tracking-wider">
          {total > 0 ? `${current} / ${total}` : 'Awaiting setlist'}
        </span>
      </div>

      {/* Modern Flowing Wave SVG Progress Path */}
      <div className="relative py-2">
        <svg className="w-full h-12 stroke-[1.25]" viewBox="0 0 100 20" fill="none">
          <defs>
            <linearGradient id="goldenGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Underlapping secondary out-of-phase wave (Nothing theme) */}
          <path
            d="M 0,10 C 20,4 30,16 50,10 C 70,4 80,16 100,10"
            stroke="url(#purpleGrad)"
            strokeLinecap="round"
            strokeDasharray="100"
            strokeDashoffset={100 - Math.min(momentum * 1.1, 100)}
            className="transition-all duration-1000 ease-in-out opacity-65"
          />

          {/* Base Unfilled Path */}
          <path
            d="M 0,10 C 25,18 25,2 50,10 C 75,18 75,2 100,10"
            stroke="#27272a"
            strokeLinecap="round"
            strokeDasharray="2 2"
          />

          {/* Active Flow Path */}
          <path
            d="M 0,10 C 25,18 25,2 50,10 C 75,18 75,2 100,10"
            stroke="url(#goldenGrad)"
            strokeLinecap="round"
            strokeDasharray="100"
            strokeDashoffset={100 - momentum}
            className="transition-all duration-1000 ease-in-out"
          />

          {/* Floating Glow Indicator Dot */}
          <circle
            cx={momentum}
            cy={10 + 4 * Math.sin((momentum * Math.PI) / 25)}
            r="2"
            fill="#f59e0b"
            className="transition-all duration-1000 ease-in-out shadow-lg animate-pulse"
            style={{ filter: 'drop-shadow(0 0 5px #f59e0b)' }}
          />
        </svg>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-none border-t border-white/5 pt-4">
        <span>Nile Soundwaves</span>
        <span>Global Journey</span>
      </div>
    </div>
  );
}
