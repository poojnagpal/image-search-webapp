'use client';

import React, { useState, useCallback } from 'react';
import type { ImageResultsProps, Image } from '@/types';
import LoadingSpinner from './LoadingSpinner';

interface ImageItemProps {
  image: Image;
  index: number;
  onEnlarge: (url: string) => void;
}

function ImageItem({ image, index, onEnlarge }: ImageItemProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const handleError = useCallback(() => {
    setImageError(true);
    setImageLoading(false);
  }, []);

  const handleLoad = useCallback(() => {
    setImageLoading(false);
  }, []);

  if (imageError) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-800/30 flex items-center justify-center">
        <div className="text-white/50 text-sm text-center p-4">
          <svg
            className="w-8 h-8 mx-auto mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p>Failed to load</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors group"
      onClick={() => onEnlarge(image.url)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEnlarge(image.url);
        }
      }}
      aria-label={`View image ${index + 1}: ${image.title || 'Search result'}`}
    >
      {imageLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800/30">
          <LoadingSpinner size="sm" />
        </div>
      )}
      <img
        src={image.url}
        alt={image.title || `Search result ${index + 1}`}
        className={`w-full h-full object-cover transition-opacity ${
          imageLoading ? 'opacity-0' : 'opacity-100'
        }`}
        loading="lazy"
        onError={handleError}
        onLoad={handleLoad}
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
    </div>
  );
}

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

function ImageModal({ imageUrl, onClose }: ImageModalProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged image view"
    >
      <div className="relative max-w-[90vw] max-h-[90vh]">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <LoadingSpinner size="lg" text="Loading image..." />
          </div>
        )}
        {imageError ? (
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white text-center">
            <p className="mb-4">Failed to load image</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt="Enlarged"
            className={`max-w-full max-h-[90vh] object-contain transition-opacity ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onError={() => setImageError(true)}
            onLoad={() => setImageLoading(false)}
          />
        )}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
          aria-label="Close image modal"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ImageResults({ images, loading = false }: ImageResultsProps) {
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

  const handleEnlarge = useCallback((url: string) => {
    setEnlargedImage(url);
  }, []);

  const handleCloseModal = useCallback(() => {
    setEnlargedImage(null);
  }, []);

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading images..." />;
  }

  if (images.length === 0) {
    return null;
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <ImageItem
            key={image.id || image.url || index}
            image={image}
            index={index}
            onEnlarge={handleEnlarge}
          />
        ))}
      </div>

      {enlargedImage && (
        <ImageModal imageUrl={enlargedImage} onClose={handleCloseModal} />
      )}
    </>
  );
}

