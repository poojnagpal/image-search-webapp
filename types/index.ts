import type { ErrorInfo } from 'react';

export interface Image {
  url: string;
  id?: string;
  title?: string;
  description?: string;
}

export interface SearchResponse {
  images: Image[];
  error?: boolean;
  message?: string;
  details?: unknown;
}

export interface SearchFormProps {
  onSubmit: (query: string) => Promise<void>;
  loading: boolean;
  disabled?: boolean;
}

export interface ImageResultsProps {
  images: Image[];
  loading?: boolean;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

