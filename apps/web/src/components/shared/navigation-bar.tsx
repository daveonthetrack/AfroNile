'use client';

import Image from 'next/image';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDialog } from '@/lib/hooks/use-dialog';
import { usePathname } from 'next/navigation';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  User,
  ShoppingBag,
  Ticket as TicketIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Home,
  Music,
  Radio,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useCartStore } from '../../modules/commerce/hooks/useCartStore';
import { useSession } from '@/lib/hooks/use-session';

export interface NavigationUser {
  name: string;
  email: string;
  avatarUrl?: string;
  isAdmin: boolean;
}

export function NavigationBar() {
  const pathname = usePathname();
  const user: NavigationUser | null = useSession((state) => state.user);
  const loadSession = useSession((state) => state.load);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { setIsOpen, getItemCount } = useCartStore();
  const itemCount = getItemCount();

  const menuRef = useDialog(mobileMenuOpen, () => setMobileMenuOpen(false));
  useEffect(() => {
    setMobileMenuOpen(false);
    void loadSession();
  }, [pathname, loadSession]);
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname === '/live/screen' || pathname.startsWith('/admin')) {
    return null;
  }

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        window.location.reload();
      }
    } catch (e) {
      console.error('Logout request failed:', e);
    }
  };

  const navLinks = [
    { label: 'About', href: '/artist' },
    { label: 'Music', href: '/music' },
    { label: 'Tour', href: '/tour' },
    { label: 'Shop', href: '/shop' },
    { label: 'Live', href: '/live' },
    { label: 'News', href: '/news' },
    { label: 'Booking', href: '/contact' },
  ];

  const tabs = [
    { label: 'Home', href: '/', Icon: Home },
    { label: 'Music', href: '/music', Icon: Music },
    { label: 'Tour', href: '/tour', Icon: TicketIcon },
    { label: 'Shop', href: '/shop', Icon: ShoppingBag },
    { label: 'Live', href: '/live', Icon: Radio },
  ];

  return (
    <>
      <header
        data-live-room={pathname === '/live' ? 'true' : undefined}
        data-menu-open={mobileMenuOpen ? 'true' : undefined}
        data-scrolled={
          scrolled || (pathname !== '/' && pathname !== '/artist') ? 'true' : undefined
        }
        className="site-nav fixed top-0 inset-x-0 z-50 h-[72px] px-4 sm:px-8 flex items-center justify-between select-none"
      >
        {/* Brand Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="site-nav__brand flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
          >
            <Image
              width={48}
              height={48}
              src="/Logo_transparent.png"
              alt="AfroNile Logo"
              className="h-6 w-6 object-contain"
            />
            <span className="inline">AfroNile</span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="site-nav__links hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex h-9 items-center rounded-full px-4',
                  isActive ? '' : 'text-[#b3a594] hover:text-white',
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {user?.isAdmin && (
            <Link
              href="/admin"
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-full px-4 text-[#f0b978] transition-colors hover:bg-[#f0b97814]',
                pathname?.startsWith('/admin') ? 'ring-1 ring-primary' : '',
              )}
            >
              <LayoutDashboard className="h-3 w-3" />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        {/* Right Section: User Controls */}
        <div className="hidden lg:flex items-center gap-2">
          <Link href="/live" className="site-nav__live mr-1">
            <i aria-hidden="true" />
            <span>Live room</span>
          </Link>

          {/* Shopping Cart Trigger */}
          <button
            onClick={() => setIsOpen(true)}
            className="site-nav__icon cursor-pointer"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && <span className="site-nav__badge">{itemCount}</span>}
          </button>

          {user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  className="site-nav__icon overflow-hidden cursor-pointer"
                  aria-label="User menu"
                >
                  {user.avatarUrl ? (
                    <Image
                      width={640}
                      height={640}
                      unoptimized={!user.avatarUrl.startsWith('/')}
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  className="min-w-[220px] rounded-3xl bg-[#1c1612] p-2 shadow-2xl animate-in fade-in-80 slide-in-from-top-1 duration-200 z-50 text-left"
                  align="end"
                  sideOffset={10}
                >
                  <div className="px-3 py-2 border-b border-zinc-900 mb-1">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-zinc-550 truncate mt-0.5">{user.email}</p>
                  </div>

                  <DropdownMenu.Item asChild>
                    <Link
                      href="/orders"
                      className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-zinc-300 hover:text-white hover:bg-zinc-900 focus:bg-zinc-900 focus:outline-none cursor-pointer transition-colors"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-zinc-500" />
                      <span>My Orders</span>
                    </Link>
                  </DropdownMenu.Item>

                  <DropdownMenu.Item asChild>
                    <Link
                      href="/tickets"
                      className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-zinc-300 hover:text-white hover:bg-zinc-900 focus:bg-zinc-900 focus:outline-none cursor-pointer transition-colors"
                    >
                      <TicketIcon className="h-3.5 w-3.5 text-zinc-500" />
                      <span>My Tickets</span>
                    </Link>
                  </DropdownMenu.Item>

                  {user.isAdmin && (
                    <DropdownMenu.Item asChild>
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-zinc-300 hover:text-white hover:bg-zinc-900 focus:bg-zinc-900 focus:outline-none cursor-pointer transition-colors"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5 text-zinc-500" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenu.Item>
                  )}

                  <DropdownMenu.Separator className="h-px bg-zinc-900 my-1" />

                  <DropdownMenu.Item
                    onSelect={handleLogout}
                    className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:bg-red-500/10 focus:outline-none cursor-pointer transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <Link href="/login" className="site-nav__signin ml-1">
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile Navigation Menu Button */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/live"
            className="site-nav__live hidden min-[375px]:inline-flex whitespace-nowrap mr-1"
          >
            <i aria-hidden="true" />
            <span>Live</span>
          </Link>

          {/* Mobile Shopping Cart Trigger */}
          <button
            onClick={() => setIsOpen(true)}
            className="site-nav__icon"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && <span className="site-nav__badge">{itemCount}</span>}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="site-nav__icon"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer Panel Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-[-1]"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Mobile Drawer Panel */}
        {mobileMenuOpen && (
          <div
            ref={menuRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="site-nav__drawer fixed inset-0 bg-[#0d0a08] px-6 pt-4 pb-10 flex flex-col gap-1 z-50 overflow-y-auto scrollbar-none"
          >
            <button
              className="site-nav__icon self-end mb-4"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'site-nav__drawer-link py-1 transition-colors',
                    isActive ? 'text-[#f0b978]' : 'text-white hover:text-[#f0b978]',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            {user?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-4 flex h-12 items-center gap-2 rounded-full bg-[#1a1512] px-5 text-sm font-semibold text-[#f0b978]"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Admin Panel</span>
              </Link>
            )}

            <div className="my-4" />

            {user ? (
              <>
                <div className="px-4 py-1.5">
                  <p className="text-xs font-bold text-white">{user.name}</p>
                  <p className="text-[10px] text-zinc-500 truncate mt-0.5">{user.email}</p>
                </div>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded-2xl text-xs text-zinc-400 hover:bg-white/5"
                >
                  <ShoppingBag className="h-4 w-4 text-zinc-500" />
                  <span>My Orders</span>
                </Link>
                <Link
                  href="/tickets"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded-2xl text-xs text-zinc-400 hover:bg-white/5"
                >
                  <TicketIcon className="h-4 w-4 text-zinc-500" />
                  <span>My Tickets</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-4 py-2.5 rounded-2xl text-xs text-red-400 hover:bg-red-500/5"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="h-14 w-full flex items-center justify-center rounded-full bg-[#b5532d] text-base font-semibold text-[#fbf4ea]"
              >
                Sign in
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Floating pill nav (mobile): the active tab grows into a terracotta pill with its label. */}
      {!mobileMenuOpen && pathname !== '/live' && (
        <nav className="pill-nav" aria-label="Quick navigation">
          {tabs.map(({ label, href, Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                onClick={() => {
                  if (typeof navigator !== 'undefined' && 'vibrate' in navigator)
                    navigator.vibrate(8);
                }}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={2.25} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
