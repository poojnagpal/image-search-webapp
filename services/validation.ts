export interface SearchQueryParams {
  q?: string;
  offset?: string;
  imageType?: string;
  size?: string;
}

export interface ValidatedSearchParams {
  query: string;
  offset: number;
  imageType?: 'png' | 'jpg' | 'gif' | 'anigif' | 'album';
  size?: 'small' | 'med' | 'big' | 'lrg' | 'huge';
}

export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const VALID_IMAGE_TYPES = ['png', 'jpg', 'gif', 'anigif', 'album'] as const;
const VALID_SIZES = ['small', 'med', 'big', 'lrg', 'huge'] as const;

export function validateSearchParams(
  params: SearchQueryParams
): ValidatedSearchParams {
  const { q, offset, imageType, size } = params;

  // Validate query
  if (!q || typeof q !== 'string') {
    throw new ValidationError('Search query parameter "q" is required', 'q');
  }

  const trimmedQuery = q.trim();
  if (trimmedQuery.length === 0) {
    throw new ValidationError('Search query cannot be empty', 'q');
  }

  if (trimmedQuery.length > 100) {
    throw new ValidationError(
      'Search query cannot exceed 100 characters',
      'q'
    );
  }

  // Validate offset
  let offsetNum = 0;
  if (offset !== undefined) {
    offsetNum = parseInt(offset, 10);
    if (isNaN(offsetNum) || offsetNum < 0) {
      throw new ValidationError(
        'Offset must be a non-negative integer',
        'offset'
      );
    }
    if (offsetNum > 1000) {
      throw new ValidationError('Offset cannot exceed 1000', 'offset');
    }
  }

  // Validate imageType
  let validatedImageType: 'png' | 'jpg' | 'gif' | 'anigif' | 'album' | undefined;
  if (imageType !== undefined) {
    if (!VALID_IMAGE_TYPES.includes(imageType as 'png' | 'jpg' | 'gif' | 'anigif' | 'album')) {
      throw new ValidationError(
        `Image type must be one of: ${VALID_IMAGE_TYPES.join(', ')}`,
        'imageType'
      );
    }
    validatedImageType = imageType as typeof validatedImageType;
  }

  // Validate size
  let validatedSize: 'small' | 'med' | 'big' | 'lrg' | 'huge' | undefined;
  if (size !== undefined) {
    if (!VALID_SIZES.includes(size as 'small' | 'med' | 'big' | 'lrg' | 'huge')) {
      throw new ValidationError(
        `Size must be one of: ${VALID_SIZES.join(', ')}`,
        'size'
      );
    }
    validatedSize = size as 'small' | 'med' | 'big' | 'lrg' | 'huge';
  }

  return {
    query: trimmedQuery,
    offset: offsetNum,
    imageType: validatedImageType,
    size: validatedSize,
  };
}

