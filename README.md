# Universal Booking Starter — SSR-First Booking UI

A **Next.js** server-side rendered, config-driven booking system supporting multiple verticals (salon, class, rental) with an embeddable widget.

## Table of Contents

- [Setup & Run Instructions](#setup--run-instructions)
- [Architecture Decisions & Trade-offs](#architecture-decisions--trade-offs)
- [Performance Measurements](#performance-measurements)
- [Observability Approach](#observability-approach)
- [Production Roadmap](#production-roadmap)
- [Features](#features)
- [Config Contract](#config-contract)

## Setup & Run Instructions

### Prerequisites

- Node.js 18+ and npm
- (Optional) Git for cloning the repository

### Installation

```bash
# Clone the repository (if applicable)
git clone <repository-url>
cd universal-booking-starter

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev

# Server runs on http://localhost:3000
# Visit http://localhost:3000 to see the home page
# Visit http://localhost:3000/booking?vertical=salon to start booking
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Testing the Embeddable Widget

1. Start the development server: `npm run dev`
2. Open `http://localhost:3000/widget-example.html` in your browser
3. The widget will automatically load and render the booking interface

### Environment Variables

Currently, no environment variables are required. The application uses:

- Default API base URL (relative URLs in client, `http://localhost:3000` on server)
- File-based configuration in `src/configs/`

For production, you may want to set:

- `NEXT_PUBLIC_API_URL` - Base URL for API calls (if different from current origin)
- `NODE_ENV` - Set to `production` for optimizations

## Architecture Decisions & Trade-offs

### 1. Next.js App Router with SSR

**Decision**: Use Next.js 14 App Router with server-side rendering for initial page loads.

**Rationale**:

- **SEO-friendly**: Initial HTML is rendered on the server, improving search engine indexing
- **Performance**: Faster First Contentful Paint (FCP) and Largest Contentful Paint (LCP) by eliminating client-side config fetching
- **Progressive Enhancement**: Works without JavaScript for basic functionality
- **Developer Experience**: Built-in routing, API routes, and optimizations

**Trade-offs**:

- ✅ Server-side rendering improves initial load performance
- ⚠️ Requires Node.js server (not static hosting)
- ⚠️ Slightly more complex deployment than pure static sites

### 2. Config-Driven Architecture

**Decision**: Use JSON configuration files to drive UI behavior and layout.

**Rationale**:

- **Flexibility**: Add new verticals (salon, class, rental) without code changes
- **Maintainability**: Business logic changes don't require code deployments
- **Consistency**: Single source of truth for booking rules and UI configuration
- **Multi-tenancy Ready**: Easy to support multiple brands/configurations

**Trade-offs**:

- ✅ Highly flexible and extensible
- ⚠️ Config validation happens at runtime (could add JSON schema validation)
- ⚠️ Large configs could impact bundle size (mitigated by server-side loading)

### 3. Context API for State Management

**Decision**: Use React Context API instead of Redux or other state management libraries.

**Rationale**:

- **Simplicity**: No external dependencies, built into React
- **Sufficient**: Booking flow state is relatively simple (selected service, provider, timeslot)
- **Performance**: Context updates are fast for this use case
- **Bundle Size**: No additional library overhead

**Trade-offs**:

- ✅ Lightweight and simple
- ⚠️ Could become complex with many nested providers (currently manageable)
- ⚠️ No built-in time-travel debugging (not needed for this use case)

### 4. SCSS Modules for Styling

**Decision**: Use SCSS modules with CSS variables for theming.

**Rationale**:

- **Scoped Styles**: Module CSS prevents style conflicts
- **Theme Support**: CSS variables allow runtime theme changes from config
- **Maintainability**: SCSS provides nesting and variables for easier maintenance
- **Performance**: CSS is extracted at build time, no runtime overhead

**Trade-offs**:

- ✅ Scoped styles prevent conflicts
- ✅ Runtime theming via CSS variables
- ⚠️ Slightly larger bundle than CSS-in-JS (but better performance)

### 5. Iframe-Based Embeddable Widget

**Decision**: Use iframe for the embeddable widget instead of direct DOM mounting.

**Rationale**:

- **Style Isolation**: Prevents CSS conflicts with host page
- **Security**: Sandboxed execution environment
- **Simplicity**: No need to worry about React version conflicts
- **CORS Handling**: Easier to handle cross-origin requests

**Trade-offs**:

- ✅ Perfect style isolation
- ✅ Works on any website regardless of tech stack
- ⚠️ Slightly higher overhead than direct mounting
- ⚠️ Requires postMessage for communication (implemented for resize)

### 6. API Route with Chaos Engineering

**Decision**: Include latency injection (100-600ms) and 8% failure rate in API routes.

**Rationale**:

- **Realistic Testing**: Simulates real-world network conditions
- **Error Handling**: Ensures robust error handling is implemented
- **Observability**: Tests logging and request tracing
- **Performance Awareness**: Developers experience realistic latencies

**Trade-offs**:

- ✅ Better testing of error handling
- ⚠️ Should be disabled in production (via environment variable)
- ⚠️ Could mask real performance issues if not careful

### 7. Client-Side Authentication

**Decision**: Use localStorage for authentication state.

**Rationale**:

- **Simplicity**: No need for session management server-side
- **Fast**: No server round-trip for auth checks
- **Stateless**: Works well with SSR architecture

**Trade-offs**:

- ✅ Simple implementation
- ⚠️ Not secure for production (tokens should be httpOnly cookies)
- ⚠️ localStorage can be accessed by XSS attacks
- ⚠️ No server-side session validation

## Performance Measurements

### Bundle Sizes (Production Build)

```
Route (app)                              Size     First Load JS
┌ ○ /                                    956 B            97 kB
├ ○ /_not-found                          875 B          88.2 kB
├ ƒ /api/availability                    0 B                0 B
├ ƒ /api/book                            0 B                0 B
├ ƒ /api/config                          0 B                0 B
├ ƒ /api/inventory                       0 B                0 B
├ ƒ /api/sessions                        0 B                0 B
├ ○ /api/widget                          0 B                0 B
├ ƒ /booking                             344 B          95.8 kB
├ ○ /bookings                            2.57 kB        98.6 kB
├ ○ /login                               2.35 kB         89.7 kB
├ ○ /signup                              2.3 kB          89.7 kB
└ ○ /widget                              1.46 kB         96.9 kB

+ First Load JS shared by all            87.4 kB
  ├ chunks/117-0908c81f297d5bc1.js       31.7 kB
  ├ chunks/fd9d1056-2ed264520dd444ed.js  53.7 kB
  └ other shared chunks (total)          1.98 kB
```

### Analysis

- **First Load JS**: ~88-98 kB (excellent for a React app)
- **Page-specific bundles**: 344 B - 2.57 kB (very small, mostly just component code)
- **Shared chunks**: 87.4 kB (React, Next.js runtime, shared components)

### Performance Optimizations

1. **Code Splitting**: Next.js automatically splits code per route
2. **Static Generation**: Home page and some routes are statically generated
3. **Server-Side Rendering**: Booking page is SSR'd, reducing client-side work
4. **SCSS Modules**: CSS is extracted at build time, no runtime CSS-in-JS
5. **Image Optimization**: (Future) Next.js Image component can be used for optimized images

### Largest Contentful Paint (LCP) Targets

**Current State** (estimated):

- **Target**: < 2.5s (Good)
- **Expected**: ~1.5-2.0s with SSR
  - Config loaded on server: ~100-200ms
  - HTML sent to client: ~50-100ms
  - JavaScript hydration: ~200-300ms
  - Initial render: ~100-200ms

**Optimization Opportunities**:

1. **Font Loading**: Preload fonts if using custom fonts
2. **Critical CSS**: Inline critical CSS for above-the-fold content
3. **Resource Hints**: Add `preconnect` and `dns-prefetch` for API calls
4. **Image Optimization**: Use Next.js Image component with proper sizing
5. **Bundle Analysis**: Use `@next/bundle-analyzer` to identify large dependencies

## Observability Approach

### Current Implementation

#### 1. Structured Logging

All API routes use structured JSON logging:

```javascript
console.error(
  JSON.stringify({
    level: "error",
    event: "api_error",
    reqId,
    route: req.url,
  })
);
```

**Format**: JSON logs with consistent fields:

- `level`: `error` | `info` | `warn`
- `event`: Event type (e.g., `api_error`, `unhandled`)
- `reqId`: Request ID for tracing
- `route`: API route path
- `message`: Error message (if applicable)
- `stack`: Stack trace (for errors)

#### 2. Request Tracing

Every API response includes an `x-request-id` header:

```javascript
response.headers.set("x-request-id", reqId);
```

**Benefits**:

- Trace requests across services
- Correlate logs with specific requests
- Debug production issues more effectively

#### 5. Real User Monitoring (RUM)

**Options**:

- **Datadog RUM**: Real user monitoring
- **Google Analytics**: Basic user tracking
- **FullStory**: Session replay
- **Hotjar**: Heatmaps and session recordings

**Metrics to Track**:

- Page load times
- JavaScript errors
- API call performance
- User interactions (clicks, form submissions)

### Observability Best Practices

1. **Structured Logging**: Use JSON format (already implemented)
2. **Request IDs**: Include in all logs and responses (already implemented)
3. **Error Context**: Include relevant context in error logs
4. **Sampling**: Sample high-volume logs to reduce costs
5. **Alerting**: Set up alerts for error rates, latency spikes
6. **Dashboards**: Create dashboards for key metrics
7. **Log Retention**: Set appropriate retention periods

## Production Roadmap

### Phase 1: Foundation (Weeks 1-2)

#### 1.1 Security Hardening

- [ ] **Authentication**: Replace localStorage with httpOnly cookies
- [ ] **CSRF Protection**: Add CSRF tokens to state-changing requests
- [ ] **Input Validation**: Add server-side validation for all inputs
- [ ] **Rate Limiting**: Implement rate limiting on API routes
- [ ] **HTTPS**: Enforce HTTPS in production
- [ ] **Security Headers**: Add security headers (CSP, HSTS, etc.)
- [ ] **Dependency Auditing**: Regularly audit dependencies for vulnerabilities

```javascript
// Example: Rate limiting middleware
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
```

#### 1.2 Environment Configuration

- [ ] **Environment Variables**: Move all config to environment variables
- [ ] **Config Validation**: Validate environment variables on startup
- [ ] **Secrets Management**: Use secrets manager (AWS Secrets Manager, HashiCorp Vault)
- [ ] **Feature Flags**: Implement feature flag system

#### 1.3 Error Handling

- [ ] **Error Boundaries**: Add React Error Boundaries
- [ ] **Error Pages**: Create custom error pages (404, 500)
- [ ] **Error Reporting**: Integrate error tracking (Sentry)
- [ ] **Graceful Degradation**: Handle API failures gracefully

### Phase 2: Performance (Weeks 3-4)

#### 2.1 Performance Optimization

- [ ] **Bundle Analysis**: Analyze bundle with `@next/bundle-analyzer`
- [ ] **Code Splitting**: Optimize code splitting strategy
- [ ] **Image Optimization**: Implement Next.js Image component
- [ ] **Font Optimization**: Optimize font loading
- [ ] **Caching Strategy**: Implement proper caching headers
- [ ] **CDN**: Set up CDN for static assets

#### 2.2 Core Web Vitals

- [ ] **LCP Optimization**: Optimize Largest Contentful Paint
- [ ] **FID Optimization**: Optimize First Input Delay
- [ ] **CLS Optimization**: Optimize Cumulative Layout Shift
- [ ] **Monitoring**: Set up Core Web Vitals monitoring

#### 2.3 Database Integration

- [ ] **Database**: Set up production database (PostgreSQL, MongoDB)
- [ ] **Connection Pooling**: Implement database connection pooling
- [ ] **Migrations**: Set up database migration system
- [ ] **Backups**: Implement automated backups

### Phase 3: Observability (Weeks 5-6)

#### 3.1 Monitoring

- [ ] **APM**: Set up Application Performance Monitoring
- [ ] **Log Aggregation**: Set up log aggregation system
- [ ] **Metrics**: Set up metrics collection
- [ ] **Dashboards**: Create monitoring dashboards
- [ ] **Alerting**: Set up alerts for critical metrics

#### 3.2 Distributed Tracing

- [ ] **OpenTelemetry**: Implement OpenTelemetry
- [ ] **Trace Collection**: Set up trace collection
- [ ] **Trace Analysis**: Set up trace analysis tools

#### 3.3 Real User Monitoring

- [ ] **RUM**: Set up Real User Monitoring
- [ ] **Session Replay**: Implement session replay (optional)
- [ ] **Error Tracking**: Track client-side errors

### Phase 4: Scalability (Weeks 7-8)

#### 4.1 Infrastructure

- [ ] **Load Balancing**: Set up load balancer
- [ ] **Auto Scaling**: Implement auto-scaling
- [ ] **Caching**: Implement Redis caching layer
- [ ] **Queue System**: Set up job queue (Bull, AWS SQS)

#### 4.2 Database Optimization

- [ ] **Indexing**: Optimize database indexes
- [ ] **Query Optimization**: Optimize slow queries
- [ ] **Read Replicas**: Set up read replicas
- [ ] **Connection Pooling**: Optimize connection pooling

#### 4.3 API Optimization

- [ ] **GraphQL**: Consider GraphQL for complex queries (optional)
- [ ] **GraphQL Caching**: Implement GraphQL caching
- [ ] **API Versioning**: Implement API versioning
- [ ] **Rate Limiting**: Implement sophisticated rate limiting

### Phase 5: Features (Weeks 9-12)

#### 5.1 Enhanced Features

- [ ] **Email Notifications**: Send booking confirmation emails
- [ ] **SMS Notifications**: Send SMS reminders (optional)
- [ ] **Calendar Integration**: Integrate with Google Calendar, Outlook
- [ ] **Payment Integration**: Integrate payment processing
- [ ] **Multi-language**: Implement internationalization (i18n)
- [ ] **Accessibility**: Improve accessibility (WCAG 2.1 AA)

#### 5.2 Widget Enhancements

- [ ] **Widget Analytics**: Track widget usage
- [ ] **Widget Customization**: Allow more widget customization
- [ ] **Widget Performance**: Optimize widget performance
- [ ] **Widget Security**: Enhance widget security

#### 5.3 Admin Features

- [ ] **Admin Dashboard**: Create admin dashboard
- [ ] **Booking Management**: Manage bookings from admin
- [ ] **Analytics**: Show booking analytics
- [ ] **Configuration UI**: Allow config changes via UI

### Phase 6: Testing & Quality (Ongoing)

#### 6.1 Testing

- [ ] **Unit Tests**: Add unit tests (Jest)
- [ ] **Integration Tests**: Add integration tests
- [ ] **E2E Tests**: Add end-to-end tests (Playwright, Cypress)
- [ ] **Visual Regression**: Add visual regression tests
- [ ] **Performance Tests**: Add performance tests

#### 6.2 Quality Assurance

- [ ] **Code Quality**: Set up ESLint, Prettier
- [ ] **Type Safety**: Consider migrating to TypeScript
- [ ] **Documentation**: Improve documentation
- [ ] **API Documentation**: Generate API documentation

### Phase 7: DevOps (Ongoing)

#### 7.1 CI/CD

- [ ] **CI Pipeline**: Set up continuous integration
- [ ] **CD Pipeline**: Set up continuous deployment
- [ ] **Automated Testing**: Run tests in CI
- [ ] **Automated Deployment**: Deploy on merge to main

#### 7.2 Infrastructure as Code

- [ ] **Terraform**: Define infrastructure as code
- [ ] **Kubernetes**: Deploy to Kubernetes (optional)
- [ ] **Docker**: Containerize application
- [ ] **Helm Charts**: Create Helm charts (if using Kubernetes)

### Immediate Next Steps (Priority Order)

1. **Security**: Replace localStorage auth with httpOnly cookies
2. **Error Tracking**: Integrate Sentry for error tracking
3. **Monitoring**: Set up basic APM (Datadog or New Relic)
4. **Database**: Set up production database
5. **Performance**: Optimize bundle size and Core Web Vitals
6. **Testing**: Add unit and integration tests
7. **CI/CD**: Set up automated deployment pipeline

## Features

- ✅ **Server-Side Rendering** — Config and initial data loaded on server
- ✅ **Config-Driven UI** — Components render based on JSON configs
- ✅ **Three Layout Variants** — Tabs, List, and Split layouts
- ✅ **Progressive Enhancement** — Works without JS, enhanced with JS
- ✅ **Responsive Design** — Mobile and desktop optimized
- ✅ **Context API** — Client-side state management
- ✅ **SCSS Styling** — Themed with CSS variables from config
- ✅ **Error Handling** — Inline error display with retry
- ✅ **Embeddable Widget** — Simple script tag integration
- ✅ **Multi-vertical Support** — Salon, class, and rental bookings

## Config Contract

Each `configs/*.json` contains:

- `vertical` — `salon` | `class` | `rental`
- `branding.theme` — Primary, background, and text colors for CSS variables
- `timeScale` — `time` (grid) or `date` (date-range)
- `catalog` — Items/classes/rentals (ids feed API queries)
- `resources` — Providers/rooms (as needed)
- `capacityModel` — `per_resource` | `seat_based` | `inventory`
- `constraints` & `policies` — Lead time, horizons, overlap, waitlist
- `layout.flow` — Defines the booking steps order
- `availability.endpoint` & `queryMap` — How the UI should call availability
- `booking.endpoint` — Where to POST a booking

**Important**: Candidates must not change these contracts; they can extend locally if well-documented.

## API Routes

- `GET /api/config?vertical=salon|class|rental` — Get configuration for a vertical
- `GET /api/availability?serviceId&providerId&start&end` — Get availability slots
- `GET /api/sessions?classId&start&end` — Get class sessions
- `GET /api/inventory?itemId&startDate&endDate` — Get rental inventory
- `POST /api/book` — Create a booking
- `GET /api/widget` — Serve widget loader script

All API routes include:

- **Latency**: 100-600ms random delay (simulates real-world conditions)
- **Failure Rate**: 8% failure rate (for testing error handling)
- **Request ID**: `x-request-id` header for tracing

## Widget Usage

See [WIDGET_README.md](./WIDGET_README.md) for detailed widget documentation.

Quick start:

```html
<div id="ghl-booking" data-config="/configs/salon.json"></div>
<script src="/widget.js" async></script>
```

## License

[Add your license here]

## Contributing

[Add contributing guidelines here]
