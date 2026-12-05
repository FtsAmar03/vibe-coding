'use client';

import React from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  onDismiss: () => void;
}

export function Toast({ message, type = 'success', onDismiss }: ToastProps) {
  const isError = type === 'error';
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${
        isError
          ? 'bg-error-container border-error/30 text-on-error-container'
          : 'bg-success-container border-success/30 text-on-success-container'
      }`}
    >
      <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
        {isError ? 'error' : 'check_circle'}
      </span>
      <span className="font-label text-label-lg">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-0.5 rounded hover:opacity-75"
      >
        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
