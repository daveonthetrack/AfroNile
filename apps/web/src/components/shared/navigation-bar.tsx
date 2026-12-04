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

  return (
    <header
      data-live-room={pathname === '/live' ? 'true' : undefined}
      data-menu-open={mobileMenuOpen ? 'true' : undefined}
      data-scrolled={scrolled || (pathname !== '/' && pathname !== '/artist') ? 'true' : undefined}
      className="site-nav fixed top-0 inset-x-0 z-50 h-16 px-4 sm:px-8 flex items-center justify-between select-none"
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
                'rounded-full px-3 py-1.5 transition-colors duration-200 hover:text-[#f1e4cf]',
                isActive ? 'bg-[#f1e4cf14] text-[#f1e4cf]' : 'text-[#f1e4cf]/65',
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
              'ml-2 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[#f2b26b] transition-colors hover:bg-[#f2b26b14]',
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
          {itemCount > 0 && (
            <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-white">
              {itemCount}
            </span>
          )}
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
                className="min-w-[220px] rounded-2xl border border-[#f1e4cf14] bg-[#15100d] p-1.5 shadow-2xl animate-in fade-in-80 slide-in-from-top-1 duration-200 z-50 text-left"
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
          className="relative min-h-11 min-w-11 flex items-center justify-center text-[#b9ab9a] hover:text-[#f1e4cf]"
          aria-label="Shopping cart"
        >
          <ShoppingBag className="h-5 w-5" />
          {itemCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-white">
              {itemCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="min-h-11 min-w-11 flex items-center justify-center text-[#b9ab9a] hover:text-[#f1e4cf]"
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
          className="site-nav__drawer fixed inset-0 bg-[#0e0a08] px-6 pt-4 pb-10 flex flex-col gap-1 z-50 overflow-y-auto scrollbar-none"
        >
          <button
            className="self-end p-3"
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
                  isActive ? 'text-[#f2b26b]' : 'text-[#f1e4cf] hover:text-[#f2b26b]',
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
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold text-primary bg-primary/5 border border-primary/10"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Admin Panel</span>
            </Link>
          )}

          <hr className="border-[#f1e4cf14] my-4" />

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
              className="h-12 w-full flex items-center justify-center rounded-full bg-[#f1e4cf] text-sm font-medium text-[#0e0a08]"
            >
              Sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
