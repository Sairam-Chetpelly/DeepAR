// ============================================
// Core Application Types
// ============================================

export type JewelryCategory =
  | 'earrings'
  | 'necklace'
  | 'rings'
  | 'bangles'
  | 'watches'
  | 'nose-ring'
  | 'bridal'
  | 'chains'
  | 'pendants'
  | 'bracelets';

export type JewelryMaterial = 'gold' | 'silver' | 'rose-gold' | 'platinum' | 'diamond' | 'mixed';

export type TrackingType = 'face' | 'hand' | 'both';

export interface JewelryItem {
  id: string;
  name: string;
  category: JewelryCategory;
  material: JewelryMaterial;
  imageUrl: string;
  thumbnailUrl: string;
  price?: number;
  description?: string;
  tags: string[];
  isActive: boolean;
  trackingType: TrackingType;
  anchorPoints: AnchorPoint[];
  metadata: JewelryMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnchorPoint {
  landmark: FaceLandmark | HandLandmark;
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
}

export type FaceLandmark =
  | 'left-ear'
  | 'right-ear'
  | 'nose-tip'
  | 'nose-bridge'
  | 'chin'
  | 'neck'
  | 'forehead'
  | 'left-cheek'
  | 'right-cheek';

export type HandLandmark =
  | 'wrist'
  | 'thumb-tip'
  | 'index-finger-tip'
  | 'middle-finger-tip'
  | 'ring-finger-tip'
  | 'pinky-tip'
  | 'index-finger-mcp'
  | 'ring-finger-mcp';

export interface JewelryMetadata {
  originalWidth: number;
  originalHeight: number;
  hasTransparency: boolean;
  fileSize: number;
  mimeType: string;
  dominantColor?: string;
  aspectRatio: number;
}

// ============================================
// AR / DeepAR Types
// ============================================

export interface DeepARConfig {
  licenseKey: string;
  canvasId?: string;
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export interface ARState {
  isInitialized: boolean;
  isLoading: boolean;
  isCameraActive: boolean;
  isFaceDetected: boolean;
  isHandDetected: boolean;
  error: string | null;
  activeJewelry: ActiveJewelryItem[];
  trackingQuality: TrackingQuality;
  fps: number;
}

export interface ActiveJewelryItem {
  id: string;
  jewelry: JewelryItem;
  position: Position3D;
  rotation: Rotation3D;
  scale: Scale3D;
  opacity: number;
  isVisible: boolean;
  layerIndex: number;
}

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface Rotation3D {
  x: number;
  y: number;
  z: number;
}

export interface Scale3D {
  x: number;
  y: number;
  z: number;
}

export type TrackingQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'lost';

export interface FaceTrackingData {
  detected: boolean;
  confidence: number;
  landmarks: Record<FaceLandmark, Position3D>;
  boundingBox: BoundingBox;
  rotation: Rotation3D;
  faceWidth: number;
  faceHeight: number;
}

export interface HandTrackingData {
  detected: boolean;
  handedness: 'left' | 'right';
  landmarks: Record<HandLandmark, Position3D>;
  boundingBox: BoundingBox;
  wristRotation: Rotation3D;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ============================================
// Upload Types
// ============================================

export interface UploadedFile {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  processedUrl?: string;
  backgroundRemoved: boolean;
  uploadedAt: Date;
}

export interface UploadProgress {
  fileId: string;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error';
  error?: string;
}

export interface JewelryUploadForm {
  name: string;
  category: JewelryCategory;
  material: JewelryMaterial;
  price?: number;
  description?: string;
  tags: string[];
  removeBackground: boolean;
}

// ============================================
// User & Auth Types
// ============================================

export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'user' | 'admin' | 'moderator';

export interface Session {
  user: User;
  expires: string;
}

// ============================================
// Gallery & Saved Looks Types
// ============================================

export interface SavedLook {
  id: string;
  userId: string;
  name: string;
  thumbnailUrl: string;
  jewelryItems: ActiveJewelryItem[];
  createdAt: Date;
  isPublic: boolean;
  likes: number;
}

export interface Screenshot {
  id: string;
  userId?: string;
  imageUrl: string;
  jewelryIds: string[];
  createdAt: Date;
}

// ============================================
// Analytics Types
// ============================================

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  sessionId: string;
  jewelryId?: string;
  category?: JewelryCategory;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalJewelry: number;
  totalTryOns: number;
  totalScreenshots: number;
  popularJewelry: JewelryItem[];
  recentActivity: AnalyticsEvent[];
  conversionRate: number;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  category?: JewelryCategory;
}

// ============================================
// Camera Types
// ============================================

export interface CameraConfig {
  facingMode: 'user' | 'environment';
  width: number;
  height: number;
  frameRate: number;
}

export interface CameraPermissionState {
  camera: PermissionState | 'unknown';
  microphone: PermissionState | 'unknown';
}

// ============================================
// Jewelry Controls Types
// ============================================

export interface JewelryControls {
  scale: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
}

export interface JewelryPreset {
  id: string;
  name: string;
  jewelryId: string;
  controls: JewelryControls;
  createdAt: Date;
}
