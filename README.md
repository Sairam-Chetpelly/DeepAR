# AI Jewelry AR Try-On

A production-ready AI-powered Live Jewelry Virtual Try-On web application built with Next.js 15, DeepAR SDK, and modern web technologies.

## 🚀 Features

- **Real-Time AR Try-On** — Live camera with DeepAR face & hand tracking
- **Smart Jewelry Positioning** — AI landmark detection for automatic placement
- **10+ Jewelry Categories** — Earrings, necklaces, rings, bangles, watches, nose rings, bridal sets, chains, pendants, bracelets
- **60 FPS Rendering** — WebGL-accelerated GPU rendering
- **Screenshot & Recording** — Capture and share your looks
- **Jewelry Upload System** — Upload with auto background removal
- **Admin Dashboard** — Manage assets, users, and analytics
- **Mobile Responsive** — Works on Android and iPhone browsers
- **Dark Mode** — Luxury dark UI with glassmorphism

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| AR Engine | DeepAR Web SDK v5.6 |
| 3D Rendering | Three.js |
| State | Zustand |
| Camera | WebRTC |
| Image Processing | Sharp + Fabric.js |
| Auth | NextAuth.js |
| Database | PostgreSQL + Prisma |
| Storage | AWS S3 |
| Deployment | Vercel + CDN |

## 📦 Installation

### Prerequisites

- Node.js 18+
- PostgreSQL database
- AWS S3 bucket (or compatible)
- DeepAR license key (free at [developer.deepar.ai](https://developer.deepar.ai))

### Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-jewelry-ar-tryon

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your values
nano .env.local

# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Environment Variables

```env
# Required
NEXT_PUBLIC_DEEPAR_LICENSE_KEY=your_deepar_license_key
NEXTAUTH_SECRET=your_nextauth_secret
DATABASE_URL=postgresql://...

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=jewelry-ar-assets

# Optional
REMOVE_BG_API_KEY=your_remove_bg_key
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

## 🎯 Getting Your DeepAR License Key

1. Go to [developer.deepar.ai](https://developer.deepar.ai)
2. Create a free account
3. Create a new project
4. Add a Web App with your domain
5. Copy the license key to `NEXT_PUBLIC_DEEPAR_LICENSE_KEY`

> DeepAR offers **unlimited FREE licenses** for testing and small projects.

## 📁 Project Structure

```
├── app/
│   ├── page.tsx              # Home page
│   ├── try-on/               # AR Try-On page
│   ├── gallery/              # Jewelry gallery
│   ├── upload/               # Upload jewelry
│   ├── admin/                # Admin dashboard
│   ├── auth/                 # Authentication
│   └── api/                  # API routes
│       ├── jewelry/          # Jewelry CRUD
│       ├── upload/           # File upload
│       ├── gallery/          # Gallery management
│       ├── analytics/        # Event tracking
│       └── auth/             # NextAuth
├── components/
│   ├── ar/                   # AR components
│   │   ├── ARCanvas.tsx      # Main AR canvas
│   │   ├── AROverlay.tsx     # Jewelry overlay renderer
│   │   ├── JewelryControls.tsx
│   │   ├── TrackingStatus.tsx
│   │   └── FPSCounter.tsx
│   ├── jewelry/              # Jewelry UI
│   │   ├── JewelryPanel.tsx
│   │   ├── JewelryGrid.tsx
│   │   └── JewelryCategoryFilter.tsx
│   ├── layout/               # Layout components
│   │   └── Navbar.tsx
│   ├── providers/            # React providers
│   └── ui/                   # shadcn/ui components
├── hooks/
│   ├── useDeepAR.ts          # DeepAR initialization
│   ├── useCamera.ts          # WebRTC camera
│   ├── useJewelryAR.ts       # AR jewelry management
│   ├── useJewelry.ts         # Jewelry data
│   ├── useScreenshot.ts      # Screenshot/recording
│   └── useUpload.ts          # File upload
├── services/
│   ├── s3.service.ts         # AWS S3 operations
│   ├── image.service.ts      # Image processing
│   └── jewelry.service.ts    # Jewelry data service
├── store/
│   ├── useARStore.ts         # AR state (Zustand)
│   ├── useJewelryStore.ts    # Jewelry state
│   └── useUIStore.ts         # UI state
├── types/
│   ├── index.ts              # Application types
│   └── deepar.d.ts           # DeepAR type declarations
├── lib/
│   ├── utils.ts              # Utility functions
│   ├── constants.ts          # App constants
│   └── auth.ts               # NextAuth config
└── prisma/
    └── schema.prisma         # Database schema
```

## 🎨 Jewelry Categories & AR Tracking

| Category | Tracking | Landmark |
|----------|----------|----------|
| Earrings | Face | Left/Right Ear |
| Necklace | Face | Neck |
| Rings | Hand | Ring Finger MCP |
| Bangles | Hand | Wrist |
| Watches | Hand | Wrist |
| Nose Ring | Face | Nose Tip |
| Bridal | Both | Multiple |
| Chains | Face | Neck |
| Pendants | Face | Neck |
| Bracelets | Hand | Wrist |

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set all environment variables in the Vercel dashboard.

### Docker

```bash
docker build -t jewelry-ar .
docker run -p 3000:3000 --env-file .env.local jewelry-ar
```

## 🔒 Security

- JWT authentication with NextAuth.js
- Signed S3 upload URLs (never expose credentials to client)
- Rate limiting on API routes
- Input validation with Zod
- CORS headers configured
- Camera permissions handled securely

## 📱 Browser Support

| Browser | Support |
|---------|---------|
| Chrome 90+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Edge 90+ | ✅ Full |
| Chrome Android | ✅ Full |
| Safari iOS 14+ | ✅ Full |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with ❤️ using [DeepAR](https://deepar.ai) and [Next.js](https://nextjs.org)
