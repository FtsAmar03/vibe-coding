'use client';

import React, { useEffect, useState } from 'react';
import { AppShell, type NavItem } from './AppShell';

const COACH_NAV: NavItem[] = [
  { label: 'Dashboard', href: '/coach/dashboard', icon: 'dashboard' },
  { label: 'Players', href: '/coach/players', icon: 'groups' },
  { label: 'Sessions', href: '/coach/sessions', icon: 'calendar_month' },
  { label: 'Attendance', href: '/coach/attendance', icon: 'fact_check' },
  { label: 'Matches', href: '/coach/matches', icon: 'scoreboard' },
  { label: 'Ready Players', href: '/coach/ready-players', icon: 'verified' },
];

interface CoachShellProps {
  pageTitle: string;
  pageSubtitle?: string;
  children: React.ReactNode;
}

export function CoachShell({
  pageTitle,
  pageSubtitle = 'Apex Academy Pro · Coach Operations',
  children,
}: CoachShellProps) {
  const [userName, setUserName] = useState('Head Coach');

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
      portalName="Coach Portal"
      brandIcon="sports_soccer"
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      navItems={COACH_NAV}
      userName={userName}
      userRoleLabel="Head Coach"
      roleBadge="Admin"
      roleFooterNote="Full academy management"
    >
      {children}
    </AppShell>
  );
}
