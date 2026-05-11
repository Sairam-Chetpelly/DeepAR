import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Camera,
  Gem,
  Sparkles,
  Zap,
  Shield,
  Smartphone,
  ArrowRight,
  Star,
  Play,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'AI Jewelry AR Try-On | Virtual Jewelry Experience',
  description:
    'Try on luxury jewelry in real-time with AI-powered augmented reality. Earrings, necklaces, rings, and more.',
};

const features = [
  {
    icon: Camera,
    title: 'Real-Time AR',
    description:
      'See jewelry on yourself instantly using your webcam with DeepAR face and hand tracking.',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
  },
  {
    icon: Gem,
    title: 'Vast Collection',
    description:
      'Browse earrings, necklaces, rings, bangles, watches, nose rings, and bridal sets.',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
  },
  {
    icon: Sparkles,
    title: 'AI Positioning',
    description:
      'Smart landmark detection automatically places jewelry at the perfect position.',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
  },
  {
    icon: Zap,
    title: '60 FPS Rendering',
    description:
      'Smooth, low-latency AR rendering optimized for WebGL with GPU acceleration.',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description:
      'All processing happens locally in your browser. No video is ever uploaded.',
    color: 'text-red-400',
    bg: 'bg-red-400/10',
  },
  {
    icon: Smartphone,
    title: 'Mobile Ready',
    description:
      'Works on Android and iPhone browsers with front camera optimization.',
    color: 'text-orange-400',
    bg: 'bg-orange-400/10',
  },
];

const categories = [
  { name: 'Earrings', icon: '👂', count: 48 },
  { name: 'Necklaces', icon: '📿', count: 36 },
  { name: 'Rings', icon: '💍', count: 52 },
  { name: 'Bangles', icon: '⭕', count: 24 },
  { name: 'Watches', icon: '⌚', count: 18 },
  { name: 'Nose Rings', icon: '✨', count: 15 },
  { name: 'Bridal', icon: '👰', count: 30 },
  { name: 'Chains', icon: '🔗', count: 22 },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background */}
        <div className="absolute inset-0 bg-luxury-dark" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="gold" className="mb-6 text-sm px-4 py-1.5">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Powered by DeepAR Technology
          </Badge>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-display mb-6 leading-tight">
            Try On{' '}
            <span className="text-gold-gradient">Luxury Jewelry</span>
            <br />
            In Real Time
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience the future of jewelry shopping. Use your camera to virtually
            try on earrings, necklaces, rings, and more with AI-powered AR tracking.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/try-on">
              <Button variant="gold" size="xl" className="group">
                <Camera className="w-5 h-5" />
                Start Try-On
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/gallery">
              <Button variant="glass" size="xl">
                <Play className="w-4 h-4" />
                View Gallery
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-16 pt-8 border-t border-white/10">
            {[
              { value: '10K+', label: 'Jewelry Items' },
              { value: '60 FPS', label: 'AR Rendering' },
              { value: '100%', label: 'Privacy Safe' },
              { value: '5★', label: 'User Rating' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-gold-gradient">{stat.value}</div>
                <div className="text-gray-500 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="gold" className="mb-4">Features</Badge>
          <h2 className="text-4xl font-bold font-display mb-4">
            Everything You Need for{' '}
            <span className="text-gold-gradient">Virtual Try-On</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Built with cutting-edge AR technology to give you the most realistic
            jewelry try-on experience possible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="luxury-card p-6 hover:border-yellow-400/20 transition-all duration-300 group"
            >
              <div
                className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="gold" className="mb-4">Collection</Badge>
          <h2 className="text-4xl font-bold font-display mb-4">
            Explore Our{' '}
            <span className="text-gold-gradient">Jewelry Categories</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link key={category.name} href={`/try-on?category=${category.name.toLowerCase()}`}>
              <div className="luxury-card p-6 text-center hover:border-yellow-400/30 hover:bg-yellow-400/5 transition-all duration-300 cursor-pointer group">
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon}
                </div>
                <h3 className="text-white font-medium">{category.name}</h3>
                <p className="text-gray-500 text-xs mt-1">{category.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="luxury-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-amber-600/5" />
            <div className="relative z-10">
              <div className="flex justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <h2 className="text-4xl font-bold font-display mb-4">
                Ready to Try On Your{' '}
                <span className="text-gold-gradient">Dream Jewelry?</span>
              </h2>
              <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                No downloads required. Works directly in your browser on any device.
                Start your virtual jewelry experience in seconds.
              </p>
              <Link href="/try-on">
                <Button variant="gold" size="xl" className="group">
                  <Camera className="w-5 h-5" />
                  Launch AR Try-On
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center">
              <Gem className="w-3.5 h-3.5 text-black" />
            </div>
            <span className="text-white font-semibold font-serif">Jewelry AR</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} AI Jewelry AR Try-On. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-gray-500 text-sm">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
