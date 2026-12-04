import React from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = 'inbox', title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-surface border border-outline rounded-lg p-10 text-center flex flex-col items-center gap-3 shadow-sm">
      <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h3 className="font-headline text-headline-sm text-primary">{title}</h3>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
