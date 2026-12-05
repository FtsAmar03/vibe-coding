'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getInitials } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

interface AppShellProps {
  portalName: string;
  brandIcon?: string;
  pageTitle: string;
  pageSubtitle?: string;
  navItems: NavItem[];
  userName: string;
  userRoleLabel: string;
  roleBadge?: string;
  roleFooterNote?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function AppShell({
  portalName,
  brandIcon = 'sports_soccer',
  pageTitle,
  pageSubtitle = 'Apex Academy Pro',
  navItems,
  userName,
  userRoleLabel,
  roleBadge,
  roleFooterNote,
  maxWidthClass = 'max-w-7xl',
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-surface">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-primary/50 z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-primary text-on-primary flex flex-col justify-between min-h-screen transform transition-transform duration-surface-enter ease-surface-enter shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Academy Brand */}
          <div className="px-5 py-5 border-b border-navy-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-secondary text-headline-md" aria-hidden="true">
                  {brandIcon}
                </span>
              </div>
              <div>
                <p className="font-title text-title-md text-on-primary leading-tight">Apex Academy</p>
                <p className="font-body text-body-sm text-navy-300">{portalName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden p-1 rounded text-navy-300 hover:text-on-primary"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label={`${portalName} navigation`} className="p-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-state-change ${
                    isActive
                      ? 'bg-secondary text-on-secondary'
                      : 'text-navy-300 hover:bg-navy-800 hover:text-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Role Context Footer + Sign Out */}
        <div className="p-4 border-t border-navy-800 space-y-3">
          <div className="rounded-lg bg-navy-800 p-3 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-navy-300 uppercase tracking-wider">
              Active Role
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-title-md text-on-primary truncate">{portalName}</span>
              {roleBadge && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md">
                  {roleBadge}
                </span>
              )}
            </div>
            {roleFooterNote && (
              <p className="font-body text-body-sm text-navy-300">{roleFooterNote}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-navy-700 text-navy-300 hover:bg-navy-800 hover:text-on-primary font-label text-label-lg transition-colors duration-state-change disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              logout
            </span>
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="bg-surface border-b border-outline px-6 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded border border-outline text-primary hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu
              </span>
            </button>
            <div>
              <h1 className="font-headline text-headline-md text-primary">{pageTitle}</h1>
              <p className="font-body text-body-sm text-on-surface-variant hidden sm:block">
                {pageSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 pl-3 border-l border-outline">
              <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-title text-title-md shrink-0">
                {getInitials(userName)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="font-title text-title-md text-primary leading-tight">{userName}</p>
                <p className="font-body text-body-sm text-on-surface-variant">{userRoleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className={`flex-1 p-6 ${maxWidthClass} w-full mx-auto flex flex-col gap-6`}>
          {children}
        </main>
      </div>
    </div>
  );
}
