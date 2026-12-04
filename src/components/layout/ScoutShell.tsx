'use client';

import React, { useEffect, useState } from 'react';
import { AppShell, type NavItem } from './AppShell';

const SCOUT_NAV: NavItem[] = [
  { label: 'Scout Dashboard', href: '/scout/dashboard', icon: 'dashboard' },
  { label: 'Ready Directory', href: '/scout/directory', icon: 'verified' },
];

export function ScoutShell({
  pageTitle,
  children,
}: {
  pageTitle: string;
  children: React.ReactNode;
}) {
  const [userName, setUserName] = useState('Regional Scout');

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
      portalName="Scout Portal"
      brandIcon="travel_explore"
      pageTitle={pageTitle}
      pageSubtitle="Apex Academy Pro · Verified Trial Pool"
      navItems={SCOUT_NAV}
      userName={userName}
      userRoleLabel="Regional Scout"
      roleBadge="Read-Only"
      roleFooterNote="Only Ready players visible"
    >
      {children}
    </AppShell>
  );
}
