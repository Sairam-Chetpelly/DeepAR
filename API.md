# API Documentation

Base URL: `http://localhost:3000/api` (development)

## Authentication

Most endpoints require authentication via NextAuth.js session cookies.

### Headers

```
Content-Type: application/json
Cookie: next-auth.session-token=...
```

---

## Jewelry Endpoints

### List Jewelry

Get a paginated list of jewelry items with optional filters.

**Endpoint:** `GET /api/jewelry`

**Query Parameters:**
- `page` (number, optional) — Page number (default: 1)
- `limit` (number, optional) — Items per page (default: 20)
- `category` (string, optional) — Filter by category
- `search` (string, optional) — Search by name/tags
- `sortBy` (string, optional) — Sort field (default: createdAt)
- `sortOrder` (string, optional) — asc | desc (default: desc)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "jewelry-123",
      "name": "Gold Diamond Earrings",
      "category": "earrings",
      "material": "gold",
      "imageUrl": "https://...",
      "thumbnailUrl": "https://...",
      "price": 1299.99,
      "description": "Beautiful gold earrings",
      "tags": ["gold", "diamond", "luxury"],
      "isActive": true,
      "trackingType": "face",
      "anchorPoints": [...],
      "metadata": {...},
      "createdAt": "2026-05-11T10:00:00Z",
      "updatedAt": "2026-05-11T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 248,
    "totalPages": 13,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Create Jewelry

Create a new jewelry item.

**Endpoint:** `POST /api/jewelry`

**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "name": "Silver Necklace",
  "category": "necklace",
  "material": "silver",
  "imageUrl": "https://...",
  "thumbnailUrl": "https://...",
  "price": 599.99,
  "description": "Elegant silver necklace",
  "tags": ["silver", "elegant"],
  "metadata": {
    "originalWidth": 1024,
    "originalHeight": 1024,
    "hasTransparency": true,
    "fileSize": 125000,
    "mimeType": "image/png",
    "aspectRatio": 1
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "jewelry-456",
    ...
  }
}
```

### Get Jewelry by ID

Get a single jewelry item.

**Endpoint:** `GET /api/jewelry/[id]`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "jewelry-123",
    ...
  }
}
```

### Update Jewelry

Update an existing jewelry item.

**Endpoint:** `PATCH /api/jewelry/[id]`

**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "name": "Updated Name",
  "price": 1499.99,
  "isActive": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "jewelry-123",
    ...
  }
}
```

### Delete Jewelry

Delete a jewelry item.

**Endpoint:** `DELETE /api/jewelry/[id]`

**Auth Required:** Yes (Admin)

**Response:**
```json
{
  "success": true,
  "message": "Jewelry deleted successfully"
}
```

---

## Upload Endpoints

### Get Presigned Upload URL

Get a presigned S3 URL for direct file upload.

**Endpoint:** `POST /api/upload/presigned-url`

**Auth Required:** Yes

**Request Body:**
```json
{
  "filename": "earrings.png",
  "contentType": "image/png",
  "size": 1024000
}
```

**Response:**
```json
{
  "success": true,
  "uploadUrl": "https://s3.amazonaws.com/...",
  "publicUrl": "https://cdn.example.com/...",
  "fileKey": "jewelry/originals/1234567890-earrings.png"
}
```

**Usage:**
```javascript
// 1. Get presigned URL
const { uploadUrl, publicUrl, fileKey } = await fetch('/api/upload/presigned-url', {
  method: 'POST',
  body: JSON.stringify({ filename, contentType, size })
}).then(r => r.json());

// 2. Upload file directly to S3
await fetch(uploadUrl, {
  method: 'PUT',
  body: file,
  headers: { 'Content-Type': contentType }
});

// 3. Process the uploaded file
await fetch('/api/upload/process', {
  method: 'POST',
  body: JSON.stringify({ fileKey, publicUrl, ... })
});
```

### Process Uploaded Image

Process an uploaded image (resize, optimize, remove background).

**Endpoint:** `POST /api/upload/process`

**Auth Required:** Yes

**Request Body:**
```json
{
  "fileKey": "jewelry/originals/1234567890-earrings.png",
  "publicUrl": "https://...",
  "removeBackground": true,
  "category": "earrings",
  "originalWidth": 2048,
  "originalHeight": 2048
}
```

**Response:**
```json
{
  "success": true,
  "processedUrl": "https://cdn.example.com/jewelry/processed/...",
  "thumbnailUrl": "https://cdn.example.com/jewelry/thumbnails/...",
  "width": 1024,
  "height": 1024,
  "hasAlpha": true
}
```

---

## Gallery Endpoints

### List Saved Looks

Get saved looks (user's own or public).

**Endpoint:** `GET /api/gallery`

**Query Parameters:**
- `public` (boolean, optional) — Show only public looks

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "look-123",
      "userId": "user-456",
      "name": "My Favorite Look",
      "thumbnailUrl": "https://...",
      "jewelryIds": ["jewelry-1", "jewelry-2"],
      "createdAt": "2026-05-11T10:00:00Z",
      "isPublic": true
    }
  ]
}
```

### Save Look

Save a new look (screenshot with jewelry configuration).

**Endpoint:** `POST /api/gallery`

**Auth Required:** Yes

**Request Body:**
```json
{
  "name": "Evening Look",
  "thumbnailUrl": "data:image/png;base64,...",
  "jewelryIds": ["jewelry-1", "jewelry-2"],
  "isPublic": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "look-789",
    ...
  }
}
```

### Delete Saved Look

Delete a saved look.

**Endpoint:** `DELETE /api/gallery/[id]`

**Auth Required:** Yes (Owner or Admin)

**Response:**
```json
{
  "success": true,
  "message": "Look deleted successfully"
}
```

---

## Analytics Endpoints

### Track Event

Track an analytics event.

**Endpoint:** `POST /api/analytics/track`

**Request Body:**
```json
{
  "event": "jewelry_try_on",
  "userId": "user-123",
  "sessionId": "session-456",
  "jewelryId": "jewelry-789",
  "category": "earrings",
  "metadata": {
    "duration": 45,
    "screenshot": true
  }
}
```

**Response:**
```json
{
  "success": true
}
```

**Event Types:**
- `jewelry_try_on` — User tried on jewelry
- `screenshot_taken` — User took screenshot
- `video_recorded` — User recorded video
- `jewelry_favorited` — User favorited jewelry
- `jewelry_shared` — User shared jewelry
- `page_view` — Page view
- `session_start` — Session started
- `session_end` — Session ended

### Get Dashboard Stats

Get analytics dashboard statistics.

**Endpoint:** `GET /api/analytics/dashboard`

**Auth Required:** Yes (Admin)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1842,
    "activeUsers": 342,
    "totalJewelry": 248,
    "totalTryOns": 12450,
    "totalScreenshots": 3218,
    "popularJewelry": [...],
    "recentActivity": [...],
    "conversionRate": 0.23
  }
}
```

---

## Authentication Endpoints

Handled by NextAuth.js

### Sign In

**Endpoint:** `POST /api/auth/signin`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Sign Out

**Endpoint:** `POST /api/auth/signout`

### Get Session

**Endpoint:** `GET /api/auth/session`

**Response:**
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "image": "https://...",
    "role": "user"
  },
  "expires": "2026-06-11T10:00:00Z"
}
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**HTTP Status Codes:**
- `200` — Success
- `201` — Created
- `400` — Bad Request (validation error)
- `401` — Unauthorized (not authenticated)
- `403` — Forbidden (not authorized)
- `404` — Not Found
- `429` — Too Many Requests (rate limited)
- `500` — Internal Server Error

---

## Rate Limiting

API endpoints are rate limited to prevent abuse:

- **Default:** 100 requests per minute per IP
- **Upload:** 10 requests per minute per user
- **Analytics:** 1000 requests per minute per user

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1620000000
```

---

## Pagination

List endpoints support pagination:

**Request:**
```
GET /api/jewelry?page=2&limit=20
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 248,
    "totalPages": 13,
    "hasNext": true,
    "hasPrev": true
  }
}
```

---

## Filtering & Sorting

**Filtering:**
```
GET /api/jewelry?category=earrings&material=gold
```

**Searching:**
```
GET /api/jewelry?search=diamond
```

**Sorting:**
```
GET /api/jewelry?sortBy=price&sortOrder=asc
```

---

## Webhooks (Future)

Webhook events for external integrations:

- `jewelry.created`
- `jewelry.updated`
- `jewelry.deleted`
- `user.registered`
- `look.saved`
- `screenshot.taken`

---

## SDK / Client Libraries

### JavaScript/TypeScript

```typescript
import { JewelryAPI } from '@/lib/api';

// List jewelry
const { data, pagination } = await JewelryAPI.list({
  category: 'earrings',
  page: 1,
  limit: 20
});

// Get jewelry
const jewelry = await JewelryAPI.get('jewelry-123');

// Create jewelry (admin only)
const newJewelry = await JewelryAPI.create({
  name: 'Gold Earrings',
  category: 'earrings',
  ...
});

// Update jewelry (admin only)
await JewelryAPI.update('jewelry-123', {
  price: 1499.99
});

// Delete jewelry (admin only)
await JewelryAPI.delete('jewelry-123');
```

---

## Testing

### cURL Examples

**List Jewelry:**
```bash
curl http://localhost:3000/api/jewelry?category=earrings
```

**Create Jewelry:**
```bash
curl -X POST http://localhost:3000/api/jewelry \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=..." \
  -d '{
    "name": "Gold Earrings",
    "category": "earrings",
    "material": "gold",
    "imageUrl": "https://...",
    "thumbnailUrl": "https://..."
  }'
```

**Track Event:**
```bash
curl -X POST http://localhost:3000/api/analytics/track \
  -H "Content-Type: application/json" \
  -d '{
    "event": "jewelry_try_on",
    "sessionId": "session-123",
    "jewelryId": "jewelry-456"
  }'
```

---

## Postman Collection

Import this collection to test all endpoints:

[Download Postman Collection](./postman_collection.json)

---

**API Version:** 1.0.0  
**Last Updated:** May 2026
