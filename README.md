# Palm Rule Engine API (Backend)

A TypeScript-based NestJS service that provides consent-safe personalization decisions using a simple rule engine with ETag caching support.

## Architecture

The backend implements two main endpoints:

- `GET /config/:siteId` - Returns configuration with cache headers (ETag + Cache-Control)
- `POST /decide` - Returns personalization decisions based on visitor data and consent

### Core Components

- **ConfigService**: Manages site configurations with file-based storage and ETag generation
- **RuleEngineService**: Implements rule engine with consent boundary enforcement
- **Rule Engine**: Supports 5 rule types with priority-based matching

## Rule Engine Logic

Rules are evaluated in priority order:

1. **Geographic Rules** (`geo`): Country-based targeting
2. **Device Rules** (`device`): Mobile/desktop/tablet targeting  
3. **Language Rules** (`language`): Language preference matching
4. **Referrer Rules** (`referrer`): Domain-based targeting
5. **Visitor Rules** (`visitor`): Returning visitor logic (only if marketing=true)
6. **Fallback**: Default variant when no rules match

## Consent Boundaries

Critical consent compliance feature:

- When `marketing=false`, only these fields may affect decisions:
  - `country`, `language`, `deviceType`, `referrerDomain`
- **`visitorId` is completely ignored** when `marketing=false`
- Ensures GDPR/privacy compliance by default

## Caching Strategy

### CDN/Edge Caching
- `/config` endpoint returns `Cache-Control: max-age=3600, must-revalidate`
- ETag header enables conditional requests (304 Not Modified)
- Edge locations serve cached content, reducing origin load

### Origin Caching  
- In-memory configuration cache with file system watching
- ETag generated from SHA256 of config file content
- Automatic cache invalidation on file changes

## Installation & Setup

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run development server
npm run dev

# Run production server
npm start
```

## Testing

Run the comprehensive test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Critical Tests

The test suite includes two acceptance criteria tests:

1. **Rule Matching Test**: Verifies geographic rule returns correct US variant
2. **Consent Boundary Test**: Confirms `marketing=false` ignores `visitorId`

## Configuration

Configuration files stored in `data/configs/{siteId}.json`:

```json
{
  "configVersion": "v1.0.0",
  "rules": [
    {
      "id": "us-mobile-users",
      "type": "geo", 
      "condition": { "country": "US" },
      "variantId": "us-focused"
    }
  ],
  "variants": [
    {
      "id": "us-focused",
      "headline": "Welcome to Our American Store!",
      "flags": ["us_market", "premium"]
    }
  ],
  "fallbackVariantId": "default"
}
```

## API Examples

### Get Configuration
```bash
curl -H "If-None-Match: {etag}" http://localhost:3001/config/demo
```

### Make Decision
```bash
curl -X POST http://localhost:3001/decide \
  -H "Content-Type: application/json" \
  -d '{
    "visitorId": "user123",
    "country": "US",
    "language": "en", 
    "deviceType": "mobile",
    "referrerDomain": "google.com",
    "marketing": true,
    "url": "https://example.com",
    "siteId": "demo"
  }'
```

## Environment Variables

```bash
PORT=3001                # Server port (default: 3001)
NODE_ENV=development     # Environment mode
CACHE_TTL=3600          # Cache TTL in seconds
```

## Production Deployment

1. Build the application: `npm run build`
2. Set environment variables
3. Ensure `data/configs/` directory exists with configuration files
4. Start with process manager: `pm2 start dist/main.js --name palm-api`

## Monitoring & Logging

The application includes:

- Request/response logging with correlation IDs
- Decision outcome tracking for A/B test analysis
- Cache hit/miss ratio monitoring
- Consent compliance audit trails# palm-outsourcing-decisioning-api-backend
