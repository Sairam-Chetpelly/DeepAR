import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'AI Jewelry AR Try-On | Virtual Jewelry Experience',
    template: '%s | AI Jewelry AR Try-On',
  },
  description:
    'Experience luxury jewelry in augmented reality. Try on earrings, necklaces, rings, and more using your camera with real-time AR face and hand tracking.',
  keywords: [
    'jewelry try-on',
    'AR jewelry',
    'virtual try-on',
    'augmented reality',
    'earrings',
    'necklace',
    'rings',
    'DeepAR',
    'face tracking',
  ],
  authors: [{ name: 'AI Jewelry AR' }],
  creator: 'AI Jewelry AR',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: 'AI Jewelry AR Try-On',
    description: 'Try on luxury jewelry in real-time with AR technology',
    siteName: 'AI Jewelry AR Try-On',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Jewelry AR Try-On',
    description: 'Try on luxury jewelry in real-time with AR technology',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
