'use client';

import React, { useState, FormEvent } from 'react';
import type { SearchFormProps } from '@/types';

export default function SearchForm({
  onSubmit,
  loading,
  disabled = false,
}: SearchFormProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    if (!query.trim() || loading || disabled) {
      return;
    }

    await onSubmit(query.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8">
      <div className="flex gap-4 items-center justify-center">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-0 bg-white opacity-20 blur-xl rounded-lg"></div>
          <div className="relative flex items-center border-r-2 border-dashed border-white/50 rounded-lg px-4 py-3 bg-white/10 backdrop-blur-sm">
            <span className="text-white mr-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent border-0 outline-0 text-white placeholder-white/70 text-base font-medium"
              disabled={loading || disabled}
              aria-label="Search query"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || disabled || !query.trim()}
          className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm"
          aria-label="Search for images"
        >
          {loading ? 'Searching...' : 'Find Image'}
        </button>
      </div>
    </form>
  );
}

