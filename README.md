# Image Search Webapp

A modern image search application built with Next.js 14, React, and TypeScript. Search for images using the Unsplash API.

## Features

- Modern Next.js 14 with App Router
- Server-side API routes for secure Unsplash API integration
- Responsive design with Tailwind CSS
- Image gallery with click-to-enlarge functionality
- TypeScript for type safety
- Environment variable configuration for API keys

## Prerequisites

- Node.js 18+ 
- npm 9+

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory:
```
UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here
```

3. Get your Unsplash Access Key:
   - Go to https://unsplash.com/developers
   - Create a new application
   - Copy the Access Key

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

- `/app` - Next.js App Router pages and API routes
- `/app/api/search` - Server-side API route handler with rate limiting
- `/services` - Business logic layer
  - `unsplash.ts` - Unsplash API service with error handling and timeout
  - `rateLimiter.ts` - Rate limiting middleware
  - `validation.ts` - Input validation utilities
  - `logger.ts` - Structured logging service
- `/components` - React components
- `/app/globals.css` - Global styles with Tailwind CSS

## API Features

- **Rate Limiting**: Configurable per-IP rate limiting with standard HTTP headers
- **Input Validation**: Comprehensive validation of query parameters
- **Error Handling**: Proper error handling with appropriate HTTP status codes
- **Timeout Protection**: Configurable timeout for Unsplash API requests
- **Structured Logging**: Production-ready logging with metadata
- **Environment Configuration**: All settings configurable via environment variables

## API Endpoint

### GET `/api/search`

Search for images using the Unsplash API.

**Query Parameters:**
- `q` (required): Search query string (max 100 characters)
- `offset` (optional): Pagination offset (default: 0, max: 1000)
- `imageType` (optional): Image type filter - `png`, `jpg`, `gif`, `anigif`, `album` (default: `png`)
- `size` (optional): Image size filter - `small`, `med`, `big`, `lrg`, `huge` (maps to Unsplash image sizes)

**Response Headers:**
- `X-RateLimit-Limit`: Maximum requests allowed per window
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: ISO timestamp when rate limit resets

**Rate Limiting:**
- Default: 10 requests per minute per IP address
- Returns `429 Too Many Requests` when limit exceeded
- Includes `Retry-After` header with seconds until reset

**Example:**
```bash
curl "http://localhost:3000/api/search?q=cats&imageType=jpg&offset=0"
```

## Security

- API keys are stored server-side only (never exposed to client)
- Comprehensive input validation and sanitization
- Rate limiting to prevent abuse
- Proper error handling without exposing internal details
- Request timeout protection
- Secure API route handlers
