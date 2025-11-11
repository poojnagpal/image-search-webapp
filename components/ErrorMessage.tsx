'use client';

import React from 'react';

interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
  type?: 'error' | 'warning' | 'info';
}

const typeStyles = {
  error: 'bg-red-500/20 border-red-500/50',
  warning: 'bg-yellow-500/20 border-yellow-500/50',
  info: 'bg-blue-500/20 border-blue-500/50',
};

export default function ErrorMessage({
  message,
  onDismiss,
  type = 'error',
}: ErrorMessageProps) {
  return (
    <div
      className={`${typeStyles[type]} border text-white px-4 py-3 rounded-lg mb-6 text-center flex items-center justify-between gap-4`}
      role="alert"
    >
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-white/80 hover:text-white transition-colors"
          aria-label="Dismiss error"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

