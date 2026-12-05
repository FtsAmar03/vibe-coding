'use client';

import React, { useEffect, useState } from 'react';
import { AppShell, type NavItem } from './AppShell';

const PLAYER_NAV: NavItem[] = [
  { label: 'Dashboard', href: '/player/dashboard', icon: 'dashboard' },
  { label: 'My Attendance', href: '/player/attendance', icon: 'fact_check' },
  { label: 'My Matches', href: '/player/matches', icon: 'scoreboard' },
  { label: 'My Profile', href: '/player/profile', icon: 'person' },
];

export function PlayerShell({
  pageTitle,
  children,
}: {
  pageTitle: string;
  children: React.ReactNode;
}) {
  const [userName, setUserName] = useState('Player');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.fullName) setUserName(data.user.fullName);
      })
      .catch(() => {});
  }, []);

  return (
    <AppShell
      portalName="Player Portal"
      brandIcon="sports_soccer"
      pageTitle={pageTitle}
      pageSubtitle="Apex Academy Pro · Personal Record"
      navItems={PLAYER_NAV}
      userName={userName}
      userRoleLabel="Academy Player"
      roleBadge="Player"
      roleFooterNote="Personal stats only"
      maxWidthClass="max-w-6xl"
    >
      {children}
    </AppShell>
  );
}
