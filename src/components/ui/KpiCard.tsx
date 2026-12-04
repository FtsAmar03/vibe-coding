import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  valueColorClass?: string;
  badge?: React.ReactNode;
}

export function KpiCard({
  label,
  value,
  subtitle,
  valueColorClass = 'text-primary',
  badge,
}: KpiCardProps) {
  return (
    <article className="bg-surface border border-outline rounded-lg p-5 shadow-sm flex flex-col justify-between gap-2 h-full">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider">
          {label}
        </span>
        {badge}
      </div>
      <p className={`font-display text-display-lg-mobile sm:text-display-lg tabular-nums ${valueColorClass}`}>
        {value}
      </p>
      {subtitle && <span className="font-body text-body-sm text-on-surface-variant">{subtitle}</span>}
    </article>
  );
}
