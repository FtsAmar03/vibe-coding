import React from 'react';

export type BadgeVariant = 'ready' | 'not-ready' | 'present' | 'absent' | 'open' | 'closed' | 'verified';

const VARIANT_STYLES: Record<BadgeVariant, { container: string; dot: string }> = {
  ready: { container: 'bg-success-container text-on-success-container', dot: 'bg-success' },
  present: { container: 'bg-success-container text-on-success-container', dot: 'bg-success' },
  verified: { container: 'bg-success-container text-on-success-container', dot: 'bg-success' },
  'not-ready': { container: 'bg-warning-container text-on-warning-container', dot: 'bg-warning' },
  open: { container: 'bg-secondary-container text-on-secondary-container', dot: 'bg-secondary' },
  absent: { container: 'bg-error-container text-on-error-container', dot: 'bg-error' },
  closed: { container: 'bg-error-container text-on-error-container', dot: 'bg-error' },
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({ variant, label, showDot = true, className = '' }: StatusBadgeProps) {
  const styles = VARIANT_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${styles.container} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
