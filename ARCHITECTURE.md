# Architecture Documentation

## System Overview

AI Jewelry AR Try-On is a full-stack web application that enables real-time augmented reality jewelry try-on using webcam/mobile camera with AI-powered face and hand tracking.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
├─────────────────────────────────────────────────────────────┤
│  Next.js 15 App Router                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   React UI   │  │  Zustand     │  │  DeepAR SDK  │     │
│  │  Components  │◄─┤  State Mgmt  │◄─┤  AR Engine   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                  │                  │             │
│         ▼                  ▼                  ▼             │
│  ┌──────────────────────────────────────────────────┐      │
│  │           WebRTC Camera + Canvas API             │      │
│  └──────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Next.js API Routes                        │
├─────────────────────────────────────────────────────────────┤
│  /api/jewelry     │  /api/upload    │  /api/gallery        │
│  /api/auth        │  /api/analytics │                       │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┼───────────┐
                │           │           │
                ▼           ▼           ▼
         ┌──────────┐ ┌──────────┐ ┌──────────┐
         │PostgreSQL│ │  AWS S3  │ │NextAuth  │
         │ Database │ │  Storage │ │   JWT    │
         └──────────┘ └──────────┘ └──────────┘
```

## Core Technologies

### Frontend Stack

**Next.js 15 (App Router)**
- Server-side rendering (SSR)
- API routes for backend logic
- File-based routing
- React Server Components
- Streaming and Suspense

**TypeScript**
- Type safety across entire codebase
- Better IDE support and autocomplete
- Compile-time error detection

**Tailwind CSS + shadcn/ui**
- Utility-first CSS framework
- Pre-built accessible components
- Dark mode support
- Responsive design system

**Zustand**
- Lightweight state management
- No boilerplate
- DevTools integration
- Persist middleware for local storage

### AR & Camera

**DeepAR Web SDK v5.6**
- Face tracking (68 landmarks)
- Hand tracking (21 landmarks per hand)
- Real-time AR effects
- WebGL rendering
- 60 FPS performance

**WebRTC**
- Native browser camera access
- MediaStream API
- Device selection
- Permission handling

**Three.js**
- 3D rendering engine
- WebGL abstraction
- Shader support
- Performance optimization

**Canvas API**
- 2D overlay rendering
- Image manipulation
- Screenshot capture
- Video recording

### Backend Services

**Next.js API Routes**
- RESTful API endpoints
- Server-side logic
- Middleware support
- Edge runtime compatible

**Prisma ORM**
- Type-safe database client
- Schema migrations
- Query builder
- Connection pooling

**NextAuth.js**
- Authentication framework
- OAuth providers (Google, GitHub)
- JWT sessions
- CSRF protection

**Sharp**
- High-performance image processing
- Resize, crop, optimize
- Format conversion
- Metadata extraction

**AWS SDK**
- S3 file storage
- Presigned URLs
- CDN integration
- Secure uploads

## Data Flow

### AR Try-On Flow

```
1. User opens /try-on page
   ↓
2. Request camera permission
   ↓
3. Initialize DeepAR SDK with license key
   ↓
4. Start camera stream (WebRTC)
   ↓
5. DeepAR processes video frames
   ↓
6. Detect face/hand landmarks
   ↓
7. User selects jewelry from panel
   ↓
8. Jewelry added to AR store (Zustand)
   ↓
9. AROverlay renders jewelry on canvas
   ↓
10. Position jewelry using landmarks
   ↓
11. Apply smoothing & jitter reduction
   ↓
12. Render at 60 FPS
```

### Upload Flow

```
1. User uploads jewelry image
   ↓
2. Validate file (type, size)
   ↓
3. Request presigned S3 URL
   ↓
4. Upload directly to S3
   ↓
5. Process image (Sharp)
   - Remove background (optional)
   - Optimize for AR
   - Generate thumbnail
   ↓
6. Upload processed images to S3
   ↓
7. Create jewelry record in database
   ↓
8. Return jewelry object to client
   ↓
9. Add to jewelry store
```

## State Management

### AR Store (useARStore)

```typescript
{
  isInitialized: boolean
  isLoading: boolean
  isCameraActive: boolean
  isFaceDetected: boolean
  isHandDetected: boolean
  error: string | null
  activeJewelry: ActiveJewelryItem[]
  trackingQuality: TrackingQuality
  fps: number
}
```

### Jewelry Store (useJewelryStore)

```typescript
{
  items: JewelryItem[]
  selectedCategory: JewelryCategory | 'all'
  searchQuery: string
  isLoading: boolean
  error: string | null
  pagination: PaginationMeta | null
  favorites: string[]
}
```

### UI Store (useUIStore)

```typescript
{
  theme: 'dark' | 'light'
  isJewelryPanelOpen: boolean
  isControlsPanelOpen: boolean
  isSettingsPanelOpen: boolean
  activeModal: string | null
  notifications: Notification[]
  globalLoading: boolean
  showFPS: boolean
  showTrackingOverlay: boolean
  mirrorCamera: boolean
}
```

## Database Schema

### Users Table
- id (PK)
- email (unique)
- name
- image
- role (USER | ADMIN | MODERATOR)
- emailVerified
- createdAt
- updatedAt

### Jewelry Table
- id (PK)
- name
- category (enum)
- material (enum)
- imageUrl
- thumbnailUrl
- price
- description
- tags (array)
- isActive
- trackingType (FACE | HAND | BOTH)
- metadata (JSON)
- createdAt
- updatedAt

### SavedLooks Table
- id (PK)
- userId (FK)
- name
- thumbnailUrl
- jewelryData (JSON)
- isPublic
- likes
- createdAt
- updatedAt

### Screenshots Table
- id (PK)
- userId (FK, nullable)
- imageUrl
- jewelryIds (array)
- createdAt

### AnalyticsEvents Table
- id (PK)
- event
- userId (nullable)
- sessionId
- jewelryId (nullable)
- category (nullable)
- metadata (JSON)
- createdAt

## API Endpoints

### Jewelry Management
- `GET /api/jewelry` — List jewelry with filters
- `POST /api/jewelry` — Create new jewelry
- `GET /api/jewelry/[id]` — Get jewelry by ID
- `PATCH /api/jewelry/[id]` — Update jewelry
- `DELETE /api/jewelry/[id]` — Delete jewelry

### File Upload
- `POST /api/upload/presigned-url` — Get S3 upload URL
- `POST /api/upload/process` — Process uploaded image

### Gallery
- `GET /api/gallery` — List saved looks
- `POST /api/gallery` — Save new look
- `DELETE /api/gallery/[id]` — Delete saved look

### Analytics
- `POST /api/analytics/track` — Track event
- `GET /api/analytics/dashboard` — Get dashboard stats

### Authentication
- `POST /api/auth/signin` — Sign in
- `POST /api/auth/signout` — Sign out
- `GET /api/auth/session` — Get session

## Performance Optimizations

### Frontend
1. **Code Splitting** — Dynamic imports for heavy components
2. **Image Optimization** — Next.js Image component with WebP
3. **Lazy Loading** — Intersection Observer for jewelry grid
4. **Memoization** — React.memo for expensive components
5. **Virtual Scrolling** — For large jewelry lists
6. **Service Worker** — Cache static assets
7. **WebGL Acceleration** — GPU rendering for AR

### Backend
1. **Database Indexing** — On frequently queried fields
2. **Connection Pooling** — Prisma connection management
3. **CDN** — Static assets served from edge
4. **Image Optimization** — Sharp for server-side processing
5. **Caching** — Redis for frequently accessed data
6. **Rate Limiting** — Prevent API abuse

### AR Rendering
1. **Frame Skipping** — Drop frames if FPS < 30
2. **Smoothing** — Lerp for jitter reduction
3. **Occlusion Culling** — Don't render hidden jewelry
4. **Texture Compression** — Reduce memory usage
5. **Batch Rendering** — Combine draw calls
6. **Web Workers** — Offload heavy computations

## Security Measures

### Authentication
- JWT tokens with expiration
- Secure HTTP-only cookies
- CSRF protection
- OAuth 2.0 for social login

### API Security
- Rate limiting per IP
- Input validation with Zod
- SQL injection prevention (Prisma)
- XSS protection (React escaping)

### File Upload
- File type validation
- File size limits
- Virus scanning (optional)
- Presigned URLs (no direct S3 access)
- Content-Type verification

### Camera Access
- Permission prompts
- No video recording without consent
- Local processing only
- No data sent to server

## Deployment Architecture

### Vercel (Recommended)

```
┌─────────────────────────────────────────┐
│         Vercel Edge Network             │
│  ┌────────────────────────────────┐    │
│  │  Next.js App (Serverless)      │    │
│  │  - SSR                          │    │
│  │  - API Routes                   │    │
│  │  - Static Assets                │    │
│  └────────────────────────────────┘    │
└─────────────────────────────────────────┘
              │
              ├─────► PostgreSQL (Supabase/Neon)
              ├─────► AWS S3 (Images)
              └─────► Redis (Cache)
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Monitoring & Analytics

### Application Monitoring
- Error tracking (Sentry)
- Performance monitoring (Vercel Analytics)
- Real User Monitoring (RUM)
- API response times

### Business Analytics
- User engagement metrics
- Jewelry try-on counts
- Popular categories
- Conversion tracking
- Session duration

### AR Performance
- FPS tracking
- Face detection rate
- Tracking quality
- Render time
- Memory usage

## Scalability Considerations

### Horizontal Scaling
- Stateless API routes
- Database connection pooling
- CDN for static assets
- Load balancing

### Vertical Scaling
- Optimize database queries
- Reduce bundle size
- Lazy load components
- Code splitting

### Caching Strategy
- Browser cache (static assets)
- CDN cache (images)
- API response cache (Redis)
- Database query cache

## Future Enhancements

1. **AI Recommendations** — Suggest jewelry based on face shape
2. **Social Features** — Share looks, follow users
3. **E-commerce Integration** — Buy jewelry directly
4. **Virtual Showroom** — 3D jewelry viewer
5. **Multi-user AR** — Try on with friends
6. **Voice Commands** — Hands-free control
7. **AR Filters** — Apply makeup, change background
8. **Mobile App** — React Native version
9. **Offline Mode** — PWA with service workers
10. **AI-Generated Jewelry** — Create custom designs

## Testing Strategy

### Unit Tests
- Component testing (Jest + React Testing Library)
- Hook testing
- Utility function testing
- Service testing

### Integration Tests
- API route testing
- Database integration
- S3 upload flow
- Authentication flow

### E2E Tests
- Playwright for browser automation
- Critical user journeys
- Cross-browser testing
- Mobile testing

### Performance Tests
- Lighthouse CI
- WebPageTest
- Load testing (k6)
- AR rendering benchmarks

## Maintenance

### Regular Tasks
- Update dependencies monthly
- Review security advisories
- Monitor error logs
- Optimize database queries
- Clean up unused assets

### Backup Strategy
- Daily database backups
- S3 versioning enabled
- Configuration backups
- Disaster recovery plan

---

**Last Updated:** May 2026
**Version:** 1.0.0
