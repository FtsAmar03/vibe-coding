import React from 'react';

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-surface border border-outline rounded-lg p-6 shadow-sm space-y-4 animate-pulse">
      <div className="h-5 w-48 bg-surface-container rounded" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 bg-surface-container rounded" />
        ))}
      </div>
    </div>
  );
}
