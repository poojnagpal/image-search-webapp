'use client';

import React, { useState, useCallback } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import SearchForm from '@/components/SearchForm';
import ImageResults from '@/components/ImageResults';
import ErrorMessage from '@/components/ErrorMessage';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { Image, SearchResponse } from '@/types';

export default function Home() {
  const [images, setImages] = useState<Image[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const handleSearch = useCallback(async (query: string): Promise<void> => {
    setIsInitialLoad(false);
    setLoading(true);
    setError(null);
    setImages([]);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SearchResponse = await response.json();

      if (data.error) {
        setError(data.message || 'Failed to search images');
        return;
      }

      const fetchedImages = data.images || [];
      setImages(fetchedImages);

      if (fetchedImages.length === 0) {
        setError('No images found. Try a different search term.');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An error occurred while searching';
      setError(`Failed to search images: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDismissError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <ErrorBoundary>
      <main className="min-h-screen bg-gradient-to-br from-[#606c88] via-[#3f4c6b] to-[#606c88] flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-4xl">
          <h1 className="text-5xl font-serif text-white text-center mb-12 drop-shadow-lg">
            Search for Images
          </h1>

          <ErrorBoundary>
            <SearchForm onSubmit={handleSearch} loading={loading} />
          </ErrorBoundary>

          {error && (
            <ErrorMessage
              message={error}
              onDismiss={handleDismissError}
              type="error"
            />
          )}

          {isInitialLoad && !loading && images.length === 0 && (
            <div className="text-center text-white/60 mt-12">
              <p className="text-lg">Enter a search term to find images</p>
            </div>
          )}

          <ErrorBoundary>
            <ImageResults images={images} loading={loading} />
          </ErrorBoundary>
        </div>
      </main>
    </ErrorBoundary>
  );
}

