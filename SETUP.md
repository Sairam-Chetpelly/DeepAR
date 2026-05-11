# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages. It may take 5-10 minutes.

## Step 2: Configure Environment

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Get your DeepAR license key:
   - Visit https://developer.deepar.ai
   - Create a free account
   - Create a new project
   - Add a Web App with domain `localhost`
   - Copy the license key

3. Edit `.env.local` and add your DeepAR key:
```env
NEXT_PUBLIC_DEEPAR_LICENSE_KEY=your_key_here
```

4. Generate a NextAuth secret:
```bash
openssl rand -base64 32
```

Add it to `.env.local`:
```env
NEXTAUTH_SECRET=your_generated_secret
```

## Step 3: Database Setup (Optional)

For development, the app uses in-memory storage. For production:

```bash
# Install PostgreSQL locally or use a cloud provider

# Update DATABASE_URL in .env.local
DATABASE_URL=postgresql://user:password@localhost:5432/jewelry_ar

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push
```

## Step 4: AWS S3 Setup (Optional)

For file uploads in production:

1. Create an S3 bucket
2. Create an IAM user with S3 access
3. Add credentials to `.env.local`:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET_NAME=your-bucket-name
```

## Step 5: Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Step 6: Test the Application

1. **Home Page** — http://localhost:3000
   - View features and categories
   - Click "Start Try-On"

2. **AR Try-On** — http://localhost:3000/try-on
   - Allow camera access when prompted
   - Wait for AR to initialize (5-10 seconds)
   - Select jewelry from the right panel
   - Adjust controls to customize position/size

3. **Gallery** — http://localhost:3000/gallery
   - Browse all jewelry items
   - Filter by category
   - Click "Try On" to test specific items

4. **Upload** — http://localhost:3000/upload
   - Upload your own jewelry images
   - Auto background removal (if API key configured)

5. **Admin Dashboard** — http://localhost:3000/admin
   - Sign in with demo credentials:
     - Email: `admin@jewelry-ar.com`
     - Password: `admin123`
   - View analytics and manage jewelry

## Troubleshooting

### Camera Not Working

- **Chrome**: Go to Settings → Privacy → Camera → Allow for localhost
- **Safari**: Safari → Settings → Websites → Camera → Allow
- **Firefox**: Click the camera icon in address bar → Allow

### DeepAR Not Loading

- Check that `NEXT_PUBLIC_DEEPAR_LICENSE_KEY` is set correctly
- Verify the license key is for the correct domain (localhost for dev)
- Check browser console for errors
- Try refreshing the page

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### TypeScript Errors

```bash
# Check types
npm run type-check

# If errors persist, check tsconfig.json
```

## Production Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Manual Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Performance Tips

1. **Enable CDN** for jewelry images
2. **Use WebP format** for better compression
3. **Optimize images** before upload (max 1024x1024)
4. **Enable caching** in production
5. **Use production build** (`npm run build`)

## Browser Requirements

- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+
- Mobile browsers with camera support

## Support

- DeepAR Docs: https://docs.deepar.ai
- Next.js Docs: https://nextjs.org/docs
- GitHub Issues: [Your repo URL]

## Demo Credentials

**Admin Account:**
- Email: admin@jewelry-ar.com
- Password: admin123

**User Account:**
- Email: user@jewelry-ar.com
- Password: user123
