import { NextRequest, NextResponse } from 'next/server';
import { UnsplashService, UnsplashServiceError } from '@/services/unsplash';
import { rateLimiter } from '@/services/rateLimiter';
import { validateSearchParams, ValidationError } from '@/services/validation';
import { logger } from '@/services/logger';

function createErrorResponse(
  message: string,
  status: number,
  details?: unknown
): NextResponse {
  return NextResponse.json(
    {
      error: true,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export async function GET(request: NextRequest) {
  try {
    // Rate limiting check
    const rateLimitResult = rateLimiter.checkLimit(request);
    if (!rateLimitResult.allowed) {
      const retryAfter = Math.ceil(
        (rateLimitResult.resetTime - Date.now()) / 1000
      );
      logger.warn('Rate limit exceeded', {
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        resetTime: rateLimitResult.resetTime,
      });

      return NextResponse.json(
        {
          error: true,
          message: 'Too many requests. Please try again later.',
          retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
            'X-RateLimit-Limit': process.env.RATE_LIMIT_MAX_REQUESTS || '10',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(
              rateLimitResult.resetTime
            ).toISOString(),
          },
        }
      );
    }

    // Extract and validate query parameters
    const searchParams = request.nextUrl.searchParams;
    const params = {
      q: searchParams.get('q') || undefined,
      offset: searchParams.get('offset') || undefined,
      imageType: searchParams.get('imageType') || undefined,
      size: searchParams.get('size') || undefined,
    };

    let validatedParams;
    try {
      validatedParams = validateSearchParams(params);
    } catch (error) {
      if (error instanceof ValidationError) {
        logger.warn('Validation error', {
          field: error.field,
          message: error.message,
        });
        return createErrorResponse(error.message, 400, {
          field: error.field,
        });
      }
      throw error;
    }

    // Initialize Unsplash service
    let unsplashService: UnsplashService;
    try {
      unsplashService = new UnsplashService();
    } catch (error) {
      logger.error(
        'Failed to initialize Unsplash service',
        error instanceof Error ? error : new Error(String(error)),
        { error: String(error) }
      );
      return createErrorResponse(
        'Server configuration error: Unsplash API not configured',
        500
      );
    }

    // Search images
    const images = await unsplashService.searchImages({
      query: validatedParams.query,
      offset: validatedParams.offset,
      imageType: validatedParams.imageType,
      size: validatedParams.size,
    });

    logger.info('Image search successful', {
      query: validatedParams.query,
      resultCount: images.length,
    });

    return NextResponse.json(
      { images },
      {
        headers: {
          'X-RateLimit-Limit': process.env.RATE_LIMIT_MAX_REQUESTS || '10',
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': new Date(
            rateLimitResult.resetTime
          ).toISOString(),
        },
      }
    );
  } catch (error) {
    if (error instanceof UnsplashServiceError) {
      logger.error(
        'Unsplash service error',
        error,
        {
          statusCode: error.statusCode,
          details: error.details,
        }
      );

      // Don't expose internal error details to client
      const statusCode = error.statusCode >= 400 && error.statusCode < 600
        ? error.statusCode
        : 500;

      return createErrorResponse(
        statusCode >= 500
          ? 'Internal server error'
          : error.message,
        statusCode
      );
    }

    if (error instanceof ValidationError) {
      logger.warn('Validation error', {
        field: error.field,
        message: error.message,
      });
      return createErrorResponse(error.message, 400, {
        field: error.field,
      });
    }
    

    // Unexpected error
    logger.error(
      'Unexpected error in search route',
      error instanceof Error ? error : new Error(String(error)),
      { error: String(error) }
    );

    return createErrorResponse('Internal server error', 500);
  }
}

