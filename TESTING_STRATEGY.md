# Testing Strategy for Image Search Webapp

## Overview
Comprehensive testing strategy covering unit, integration, component, E2E, performance, and security tests.

---

## 1. Unit Tests

### 1.1 Service Layer Tests

#### `services/validation.ts`
- ✅ Valid query parameter validation
- ✅ Empty query rejection
- ✅ Query length limits (max 100 chars)
- ✅ Invalid offset values (negative, NaN, > 1000)
- ✅ Valid imageType enum values
- ✅ Invalid imageType rejection
- ✅ Valid size enum values
- ✅ Invalid size rejection
- ✅ Whitespace trimming
- ✅ Missing required `q` parameter

#### `services/rateLimiter.ts`
- ✅ Rate limit check within window
- ✅ Rate limit exceeded after max requests
- ✅ Rate limit reset after window expires
- ✅ IP identification from headers (x-forwarded-for, x-real-ip)
- ✅ Cleanup interval removes expired entries
- ✅ Multiple IPs tracked independently
- ✅ `destroy()` clears store and interval

#### `services/unsplash.ts`
- ✅ Constructor validates UNSPLASH_ACCESS_KEY exists
- ✅ Constructor rejects empty/placeholder keys
- ✅ `buildSearchUrl()` encodes query correctly
- ✅ `buildSearchUrl()` calculates page from offset
- ✅ `getImageUrl()` returns correct size URLs
- ✅ `fetchWithTimeout()` aborts on timeout
- ✅ Handles 401 (unauthorized) errors
- ✅ Handles 403 (forbidden) errors
- ✅ Handles 429 (rate limit) errors
- ✅ Handles 500+ server errors
- ✅ Handles network errors
- ✅ Handles invalid JSON responses
- ✅ Handles missing results array
- ✅ Maps Unsplash response to ImageResult format
- ✅ Timeout configuration from env

#### `services/logger.ts`
- ✅ Log levels (error, warn, info, debug)
- ✅ Development vs production logging
- ✅ Error object formatting
- ✅ Metadata inclusion
- ✅ Timestamp formatting

---

## 2. Integration Tests

### 2.1 API Route Tests (`app/api/search/route.ts`)

#### Happy Path
- ✅ Successful search with valid query
- ✅ Returns images array
- ✅ Includes rate limit headers
- ✅ Logs successful search

#### Validation Errors
- ✅ Missing `q` parameter → 400
- ✅ Empty `q` parameter → 400
- ✅ Invalid offset → 400
- ✅ Invalid imageType → 400
- ✅ Invalid size → 400
- ✅ Error response format matches spec

#### Rate Limiting
- ✅ First request succeeds
- ✅ Requests within limit succeed
- ✅ Exceeding limit → 429
- ✅ Retry-After header present
- ✅ Rate limit headers correct
- ✅ Different IPs tracked separately

#### Unsplash Service Errors
- ✅ Missing API key → 500
- ✅ Invalid API key → 401
- ✅ Unsplash API timeout → 504
- ✅ Unsplash API 429 → proper error handling
- ✅ Network failure → 503
- ✅ Invalid response format → 500

#### Error Response Format
- ✅ Standard error JSON structure
- ✅ Field details for validation errors
- ✅ No internal details exposed (500 errors)

---

## 3. Component Tests

### 3.1 `SearchForm.tsx`
- ✅ Renders input and button
- ✅ Updates query state on input change
- ✅ Calls onSubmit with trimmed query
- ✅ Prevents submit on empty query
- ✅ Disables form when loading
- ✅ Disables form when disabled prop true
- ✅ Shows "Searching..." when loading
- ✅ Accessibility: aria-labels present
- ✅ Enter key submits form
- ✅ Button disabled when query empty

### 3.2 `ImageResults.tsx`
- ✅ Renders loading spinner when loading=true
- ✅ Renders nothing when images empty
- ✅ Renders image grid with correct count
- ✅ ImageItem handles image load
- ✅ ImageItem handles image error
- ✅ Clicking image opens modal
- ✅ Modal closes on backdrop click
- ✅ Modal closes on Escape key
- ✅ Modal closes on close button
- ✅ Body scroll locked when modal open
- ✅ Keyboard navigation (Enter/Space on image)
- ✅ Accessibility: alt text, aria-labels

### 3.3 `ErrorBoundary.tsx`
- ✅ Catches child component errors
- ✅ Renders fallback UI on error
- ✅ Shows error message
- ✅ Shows stack trace in development
- ✅ Hides stack trace in production
- ✅ Reset button clears error state
- ✅ Calls onError callback
- ✅ Custom fallback prop works

### 3.4 `ErrorMessage.tsx`
- ✅ Displays error message
- ✅ Calls onDismiss on button click
- ✅ Renders correct type styling

### 3.5 `LoadingSpinner.tsx`
- ✅ Renders spinner
- ✅ Size variants work
- ✅ Optional text displays

### 3.6 `app/page.tsx` (Home Component)
- ✅ Initial render shows placeholder
- ✅ Search triggers API call
- ✅ Loading state during search
- ✅ Displays images on success
- ✅ Displays error on failure
- ✅ Clears previous images on new search
- ✅ Handles empty results
- ✅ Error dismissal works
- ✅ Multiple searches work sequentially

---

## 4. End-to-End (E2E) Tests

### 4.1 User Flows
- ✅ Complete search flow: enter query → see results
- ✅ Search with no results → see "no images" message
- ✅ Click image → modal opens
- ✅ Close modal via backdrop/button/Escape
- ✅ Multiple searches in sequence
- ✅ Error handling: network failure → user sees error
- ✅ Rate limit exceeded → user sees retry message

### 4.2 Browser Compatibility
- ✅ Chrome/Edge
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

### 4.3 Responsive Design
- ✅ Desktop layout (4 columns)
- ✅ Tablet layout (3 columns)
- ✅ Mobile layout (2 columns)
- ✅ Modal responsive on all screen sizes

---

## 5. Performance Tests

### 5.1 API Performance
- ✅ Response time < 2s for successful requests
- ✅ Timeout handling (10s default)
- ✅ Concurrent request handling
- ✅ Rate limiter performance under load

### 5.2 Frontend Performance
- ✅ Image lazy loading works
- ✅ Large result sets render efficiently
- ✅ Modal opens/closes smoothly
- ✅ No memory leaks (multiple searches)
- ✅ Bundle size analysis

### 5.3 Load Testing
- ✅ 100 concurrent requests
- ✅ Rate limiter under sustained load
- ✅ Memory usage over time

---

## 6. Security Tests

### 6.1 Input Validation
- ✅ XSS prevention in query parameter
- ✅ SQL injection (if applicable)
- ✅ Path traversal attempts
- ✅ Extremely long query strings
- ✅ Special characters in query
- ✅ Unicode handling

### 6.2 Rate Limiting
- ✅ IP spoofing attempts
- ✅ Distributed attack simulation
- ✅ Rate limit bypass attempts

### 6.3 API Security
- ✅ API key not exposed in responses
- ✅ Error messages don't leak sensitive info
- ✅ CORS configuration (if applicable)
- ✅ Request origin validation

---

## 7. Accessibility Tests

### 7.1 WCAG Compliance
- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Screen reader compatibility
- ✅ Focus indicators visible
- ✅ Color contrast ratios
- ✅ Alt text on images
- ✅ ARIA labels and roles
- ✅ Form labels associated

### 7.2 Manual Testing
- ✅ Test with screen reader (NVDA/JAWS/VoiceOver)
- ✅ Test keyboard-only navigation
- ✅ Test with high contrast mode

---

## 8. Test Infrastructure Setup

### Recommended Tools

#### Unit & Integration Tests
- **Jest** - Test runner and assertion library
- **@testing-library/react** - React component testing
- **@testing-library/jest-dom** - DOM matchers
- **@testing-library/user-event** - User interaction simulation
- **nock** or **msw** - HTTP mocking for API tests

#### E2E Tests
- **Playwright** or **Cypress** - Browser automation
- **@playwright/test** - Recommended for Next.js

#### Coverage
- **@jest/coverage** - Code coverage reports
- Target: 80%+ coverage

### Test File Structure
```
__tests__/
  unit/
    services/
      validation.test.ts
      rateLimiter.test.ts
      unsplash.test.ts
      logger.test.ts
  integration/
    api/
      search.test.ts
  components/
    SearchForm.test.tsx
    ImageResults.test.tsx
    ErrorBoundary.test.tsx
    ErrorMessage.test.tsx
    LoadingSpinner.test.tsx
  e2e/
    search-flow.spec.ts
    error-handling.spec.ts
```

---

## 9. Test Data & Mocking

### Mock Data
- Mock Unsplash API responses
- Mock error responses (401, 403, 429, 500)
- Sample image arrays for component tests
- Invalid input variations

### Environment Setup
- `.env.test` for test configuration
- Mock API keys for testing
- Test-specific rate limit values

---

## 10. CI/CD Integration

### GitHub Actions / CI Pipeline
- ✅ Run tests on PR
- ✅ Run tests on push to main
- ✅ Coverage reporting
- ✅ Fail build if coverage < threshold
- ✅ E2E tests in CI (headless browsers)

---

## 11. Test Execution Commands

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# E2E tests
npm run test:e2e

# All tests
npm run test:all
```

---

## 12. Priority Order

### Phase 1: Critical Path (Week 1)
1. Validation service tests
2. API route integration tests (happy path + errors)
3. SearchForm component tests
4. ImageResults component tests

### Phase 2: Core Features (Week 2)
5. Unsplash service tests
6. Rate limiter tests
7. ErrorBoundary tests
8. E2E search flow

### Phase 3: Polish & Edge Cases (Week 3)
9. Performance tests
10. Security tests
11. Accessibility tests
12. Browser compatibility tests

---

## 13. Test Examples

### Example: Validation Test
```typescript
describe('validateSearchParams', () => {
  it('should reject empty query', () => {
    expect(() => validateSearchParams({ q: '' }))
      .toThrow(ValidationError);
  });
  
  it('should accept valid query', () => {
    const result = validateSearchParams({ q: 'nature' });
    expect(result.query).toBe('nature');
  });
});
```

### Example: Component Test
```typescript
describe('SearchForm', () => {
  it('should call onSubmit with trimmed query', async () => {
    const onSubmit = jest.fn();
    render(<SearchForm onSubmit={onSubmit} loading={false} />);
    
    const input = screen.getByLabelText('Search query');
    await userEvent.type(input, '  nature  ');
    await userEvent.click(screen.getByText('Find Image'));
    
    expect(onSubmit).toHaveBeenCalledWith('nature');
  });
});
```

### Example: API Integration Test
```typescript
describe('GET /api/search', () => {
  it('should return images for valid query', async () => {
    const response = await fetch('/api/search?q=nature');
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.images).toBeInstanceOf(Array);
  });
  
  it('should return 400 for missing query', async () => {
    const response = await fetch('/api/search');
    const data = await response.json();
    
    expect(response.status).toBe(400);
    expect(data.error).toBe(true);
  });
});
```

---

## 14. Metrics & Success Criteria

- **Code Coverage**: ≥ 80%
- **Test Execution Time**: < 30s for unit tests
- **E2E Test Time**: < 2min
- **API Response Time**: < 2s (p95)
- **Zero Critical Bugs**: All critical paths tested
- **Accessibility Score**: WCAG 2.1 AA compliant

