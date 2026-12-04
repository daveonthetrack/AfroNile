'use client';

import { create } from 'zustand';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

interface SessionState {
  user: SessionUser | null;
  loaded: boolean;
  load: () => Promise<void>;
}

// The JWT check is cheap (no database), so it is re-run on navigation to pick up sign-in/out.
export const useSession = create<SessionState>((set) => ({
  user: null,
  loaded: false,
  load: () =>
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user: SessionUser | null }) => set({ user: data.user, loaded: true }))
      .catch(() => set({ user: null, loaded: true })),
}));
