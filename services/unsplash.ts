import { logger } from './logger';

interface UnsplashImage {
  id: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  width: number;
  height: number;
  description: string | null;
  alt_description: string | null;
  color: string | null;
}

interface UnsplashSearchResponse {
  total: number;
  total_pages: number;
  results: UnsplashImage[];
}

interface UnsplashErrorResponse {
  errors?: string[];
}

export interface SearchParams {
  query: string;
  offset?: number;
  imageType?: 'png' | 'jpg' | 'gif' | 'anigif' | 'album';
  size?: 'small' | 'med' | 'big' | 'lrg' | 'huge';
}

export interface ImageResult {
  url: string;
  type?: string;
}

export class UnsplashServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'UnsplashServiceError';
  }
}

export class UnsplashService {
  private readonly baseUrl = 'https://api.unsplash.com';
  private readonly accessKey: string;
  private readonly timeout: number;

  constructor() {
    const accessKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!accessKey) {
      throw new Error('UNSPLASH_ACCESS_KEY environment variable is not set');
    }
    const trimmedAccessKey = accessKey.trim();
    if (trimmedAccessKey.length === 0) {
      throw new Error('UNSPLASH_ACCESS_KEY environment variable is empty');
    }
    if (trimmedAccessKey === 'your_unsplash_access_key_here') {
      throw new Error('UNSPLASH_ACCESS_KEY is set to placeholder value. Please set your actual Unsplash Access Key in .env.local');
    }
    this.accessKey = trimmedAccessKey;
    this.timeout = parseInt(process.env.UNSPLASH_API_TIMEOUT || '10000', 10);
  }

  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeout: number
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new UnsplashServiceError(
          'Request timeout: Unsplash API did not respond in time',
          504
        );
      }
      throw error;
    }
  }

  private buildSearchUrl(params: SearchParams): string {
    const { query, offset = 0 } = params;
    const encodedQuery = encodeURIComponent(query);
    const url = new URL(`${this.baseUrl}/search/photos`);
    
    url.searchParams.set('query', encodedQuery);
    url.searchParams.set('page', (Math.floor(offset / 10) + 1).toString());
    url.searchParams.set('per_page', '10');
    url.searchParams.set('orientation', 'landscape');

    return url.toString();
  }

  private getImageUrl(image: UnsplashImage, size?: string): string {
    if (!size) {
      return image.urls.regular;
    }

    switch (size) {
      case 'small':
        return image.urls.small;
      case 'med':
        return image.urls.regular;
      case 'big':
      case 'lrg':
        return image.urls.full;
      case 'huge':
        return image.urls.raw;
      default:
        return image.urls.regular;
    }
  }

  async searchImages(params: SearchParams): Promise<ImageResult[]> {
    const url = this.buildSearchUrl(params);
    
    logger.debug('Searching Unsplash API', { url, query: params.query });

    try {
      const response = await this.fetchWithTimeout(
        url,
        {
          headers: {
            Authorization: `Client-ID ${this.accessKey}`,
            'Accept-Version': 'v1',
          },
        },
        this.timeout
      );

      if (!response.ok) {
        let errorData: UnsplashErrorResponse | null = null;
        let responseText: string | null = null;
        try {
          responseText = await response.text();
          if (responseText) {
            errorData = JSON.parse(responseText) as UnsplashErrorResponse;
          }
        } catch {
          logger.error('Unsplash API error response is not JSON', undefined, {
            status: response.status,
            statusText: response.statusText,
            responseText: responseText?.substring(0, 500),
          });
        }

        const errorMessage =
          errorData?.errors?.join(', ') ||
          `Unsplash API returned status ${response.status}`;

        logger.error('Unsplash API error', undefined, {
          status: response.status,
          errorMessage,
          errorData,
          url: url.replace(this.accessKey, '[REDACTED]'),
        });

        let userFriendlyMessage = errorMessage;
        if (response.status === 401) {
          userFriendlyMessage = 'Invalid Unsplash Access Key. Please check your UNSPLASH_ACCESS_KEY in .env.local and ensure it matches your Unsplash application Access Key.';
        } else if (response.status === 403) {
          userFriendlyMessage = 'Access forbidden. Please check your Unsplash API access key permissions.';
        } else if (response.status === 429) {
          userFriendlyMessage = 'Rate limit exceeded. Please try again later.';
        }

        throw new UnsplashServiceError(
          `Failed to fetch images from Unsplash: ${userFriendlyMessage}`,
          response.status,
          errorData
        );
      }

      const data: UnsplashSearchResponse = await response.json();

      if (!data || !Array.isArray(data.results)) {
        logger.error('Invalid response format from Unsplash API', undefined, {
          dataType: typeof data,
          data: data,
        });
        throw new UnsplashServiceError(
          'Invalid response format from Unsplash API',
          500,
          data
        );
      }

      const images: ImageResult[] = data.results.map((image) => ({
        url: this.getImageUrl(image, params.size),
        type: 'jpg',
      }));

      logger.info('Successfully parsed Unsplash API response', {
        totalResults: data.total,
        totalPages: data.total_pages,
        imagesFound: images.length,
      });

      return images;
    } catch (error) {
      if (error instanceof UnsplashServiceError) {
        throw error;
      }

      if (error instanceof TypeError && error.message.includes('fetch')) {
        logger.error('Network error connecting to Unsplash API', error);
        throw new UnsplashServiceError(
          'Network error: Unable to reach Unsplash API',
          503,
          error.message
        );
      }

      logger.error('Unexpected error in Unsplash service', 
        error instanceof Error ? error : new Error(String(error)),
        { error: String(error) }
      );

      throw new UnsplashServiceError(
        'Unexpected error occurred while fetching images',
        500,
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }
}

