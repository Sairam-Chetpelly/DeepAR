import type { JewelryCategory, JewelryMaterial } from '@/types';

// ============================================
// Jewelry Categories
// ============================================

export const JEWELRY_CATEGORIES: {
  value: JewelryCategory | 'all';
  label: string;
  icon: string;
  trackingType: 'face' | 'hand' | 'both';
}[] = [
  { value: 'all', label: 'All', icon: '💎', trackingType: 'both' },
  { value: 'earrings', label: 'Earrings', icon: '👂', trackingType: 'face' },
  { value: 'necklace', label: 'Necklace', icon: '📿', trackingType: 'face' },
  { value: 'rings', label: 'Rings', icon: '💍', trackingType: 'hand' },
  { value: 'bangles', label: 'Bangles', icon: '⭕', trackingType: 'hand' },
  { value: 'watches', label: 'Watches', icon: '⌚', trackingType: 'hand' },
  { value: 'nose-ring', label: 'Nose Ring', icon: '✨', trackingType: 'face' },
  { value: 'bridal', label: 'Bridal', icon: '👰', trackingType: 'both' },
  { value: 'chains', label: 'Chains', icon: '🔗', trackingType: 'face' },
  { value: 'pendants', label: 'Pendants', icon: '🏅', trackingType: 'face' },
  { value: 'bracelets', label: 'Bracelets', icon: '🪬', trackingType: 'hand' },
];

export const JEWELRY_MATERIALS: {
  value: JewelryMaterial;
  label: string;
  color: string;
}[] = [
  { value: 'gold', label: 'Gold', color: '#D4AF37' },
  { value: 'silver', label: 'Silver', color: '#C0C0C0' },
  { value: 'rose-gold', label: 'Rose Gold', color: '#B76E79' },
  { value: 'platinum', label: 'Platinum', color: '#E5E4E2' },
  { value: 'diamond', label: 'Diamond', color: '#B9F2FF' },
  { value: 'mixed', label: 'Mixed', color: '#9CA3AF' },
];

// ============================================
// Camera Configuration
// ============================================

export const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  video: {
    width: { ideal: 1280, max: 1920 },
    height: { ideal: 720, max: 1080 },
    frameRate: { ideal: 30, max: 60 },
    facingMode: 'user',
  },
  audio: false,
};

export const MOBILE_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  video: {
    width: { ideal: 720, max: 1280 },
    height: { ideal: 1280, max: 1920 },
    frameRate: { ideal: 30 },
    facingMode: 'user',
  },
  audio: false,
};

// ============================================
// DeepAR Configuration
// ============================================

export const DEEPAR_CANVAS_SIZE = {
  width: 1280,
  height: 720,
};

export const DEEPAR_EFFECTS_BASE_URL = 'https://cdn.jsdelivr.net/npm/deepar/effects/';

// ============================================
// Upload Configuration
// ============================================

export const UPLOAD_CONFIG = {
  maxFileSizeMB: 10,
  maxFileSizeBytes: 10 * 1024 * 1024,
  acceptedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  thumbnailSize: { width: 300, height: 300 },
  optimizedSize: { width: 1024, height: 1024 },
};

// ============================================
// AR Rendering Configuration
// ============================================

export const AR_CONFIG = {
  smoothingFactor: 0.7,
  jitterThreshold: 2,
  minConfidence: 0.5,
  maxJewelryItems: 5,
  defaultScale: 1.0,
  defaultOpacity: 1.0,
  renderFPS: 60,
};

// ============================================
// Jewelry Landmark Mapping
// ============================================

export const CATEGORY_LANDMARK_MAP: Record<
  JewelryCategory,
  { primary: string; secondary?: string }
> = {
  earrings: { primary: 'left-ear', secondary: 'right-ear' },
  necklace: { primary: 'neck' },
  rings: { primary: 'ring-finger-mcp' },
  bangles: { primary: 'wrist' },
  watches: { primary: 'wrist' },
  'nose-ring': { primary: 'nose-tip' },
  bridal: { primary: 'left-ear', secondary: 'right-ear' },
  chains: { primary: 'neck' },
  pendants: { primary: 'neck' },
  bracelets: { primary: 'wrist' },
};

// ============================================
// API Routes
// ============================================

export const API_ROUTES = {
  jewelry: {
    list: '/api/jewelry',
    create: '/api/jewelry',
    get: (id: string) => `/api/jewelry/${id}`,
    update: (id: string) => `/api/jewelry/${id}`,
    delete: (id: string) => `/api/jewelry/${id}`,
  },
  upload: {
    presignedUrl: '/api/upload/presigned-url',
    process: '/api/upload/process',
    removeBackground: '/api/upload/remove-background',
  },
  auth: {
    signIn: '/api/auth/signin',
    signOut: '/api/auth/signout',
    session: '/api/auth/session',
  },
  gallery: {
    list: '/api/gallery',
    save: '/api/gallery',
    delete: (id: string) => `/api/gallery/${id}`,
  },
  analytics: {
    track: '/api/analytics/track',
    dashboard: '/api/analytics/dashboard',
  },
};

// ============================================
// Navigation
// ============================================

export const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: 'Home' },
  { href: '/try-on', label: 'Try On', icon: 'Camera' },
  { href: '/gallery', label: 'Gallery', icon: 'Image' },
  { href: '/upload', label: 'Upload', icon: 'Upload' },
];

export const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/admin/jewelry', label: 'Jewelry', icon: 'Gem' },
  { href: '/admin/users', label: 'Users', icon: 'Users' },
  { href: '/admin/analytics', label: 'Analytics', icon: 'BarChart' },
];

// ============================================
// Error Messages
// ============================================

export const ERROR_MESSAGES = {
  camera: {
    permission: 'Camera permission denied. Please allow camera access to use AR try-on.',
    notFound: 'No camera found. Please connect a camera and try again.',
    notSupported: 'Your browser does not support camera access.',
    generic: 'Failed to access camera. Please try again.',
  },
  deepar: {
    init: 'Failed to initialize AR engine. Please refresh the page.',
    license: 'Invalid DeepAR license key. Please check your configuration.',
    webgl: 'WebGL is not supported in your browser. Please use a modern browser.',
  },
  upload: {
    size: 'File size exceeds the maximum limit of 10MB.',
    type: 'Invalid file type. Please upload a JPG, PNG, or WebP image.',
    generic: 'Upload failed. Please try again.',
  },
  auth: {
    unauthorized: 'You must be logged in to perform this action.',
    forbidden: 'You do not have permission to perform this action.',
  },
};
