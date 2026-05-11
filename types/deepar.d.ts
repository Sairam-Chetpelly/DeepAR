// DeepAR SDK Type Augmentations
// Based on DeepAR Web SDK v5.6.x — actual class name is DeepAR, cleanup method is shutdown()

declare module 'deepar' {
  export interface DeepARParams {
    licenseKey: string;
    licenceKey?: string; // legacy alias
    previewElement?: HTMLElement;
    canvas?: HTMLCanvasElement;
    effect?: string;
    rootPath?: string;
    additionalOptions?: DeepARAdditionalOptions;
  }

  export interface DeepARAdditionalOptions {
    cameraConfig?: CameraConfig;
    hint?: string | string[];
    deeparWasmPath?: string;
    segmentationInfoZip?: string;
    exposure?: number;
    envMapIntensity?: number;
    toneMapping?: string;
    customEnvMapPath?: string;
    disableDefaultCamera?: boolean;
  }

  export interface CameraConfig {
    facingMode?: 'user' | 'environment';
    disableDefaultCamera?: boolean;
    deviceId?: string;
    rotation?: number;
    mirror?: boolean;
    mediaStreamConstraints?: MediaStreamConstraints;
    cameraPermissionAsked?: () => void;
    cameraPermissionGranted?: () => void;
  }

  export interface DeepARCallbacks {
    onFaceVisibilityChanged?: (visible: boolean) => void;
    onImageVisibilityChanged?: (visible: boolean) => void;
    onVideoStarted?: () => void;
    onScreenshotTaken?: (photo: string) => void;
    onVideoRecordingFinished?: (video: string) => void;
    onError?: (errorType: string, message: string) => void;
    onFaceTracked?: (faceData: FaceData) => void;
  }

  export interface FaceData {
    detected: boolean;
    poseMatrix: number[];
    vertices: number[];
    normals: number[];
    textureCoords: number[];
    triangles: number[];
    actions: Record<string, number>;
    emotions: Record<string, number>;
    translation: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  }

  export interface SwitchEffectOptions {
    slot?: string;
    face?: number;
    envmap?: string | ArrayBuffer;
    diamondEnvMap?: string | ArrayBuffer;
  }

  export interface StartCameraOptions {
    mirror?: boolean;
    mediaStreamConstraints?: MediaStreamConstraints;
    cameraPermissionAsked?: () => void;
    cameraPermissionGranted?: () => void;
  }

  export interface StartVideoRecordingOptions {
    recordAudio?: boolean;
    audioTrack?: MediaStreamTrack;
    audioBitRate?: number;
    videoBitRate?: number;
    videoFrameRate?: number;
    audioSampleRate?: number;
    mimeType?: string;
  }

  export class DeepAR {
    callbacks: DeepARCallbacks;
    ScriptingAPI: ScriptingAPI;

    // Effects
    switchEffect(effect: string | ArrayBuffer, options?: SwitchEffectOptions): Promise<void>;
    clearEffect(slot?: string): void;

    // Screenshot / Recording
    takeScreenshot(): Promise<string>;
    startVideoRecording(options?: StartVideoRecordingOptions): Promise<void>;
    finishVideoRecording(): Promise<Blob>;

    // Background
    backgroundBlur(enabled: boolean, strength?: number): Promise<void>;
    backgroundReplacement(enabled: boolean, imageUrl?: string, mode?: string): Promise<void>;

    // Camera
    setVideoElement(video: HTMLVideoElement, mirror?: boolean): void;
    startCamera(options?: StartCameraOptions): Promise<void>;
    stopCamera(): void;
    stopVideo(): void;

    // Lifecycle — use shutdown() to destroy the instance
    shutdown(): void;

    // Pause / Resume
    setPaused(paused: boolean): void;

    // Canvas
    getCanvas(): HTMLCanvasElement;

    // Render listeners
    addPreRenderListener(listener: () => void): void;
    addPostRenderListener(listener: () => void): void;
    removePreRenderListener(listener: () => void): void;
    removePostRenderListener(listener: () => void): void;

    // Stats
    showStats(show: boolean): void;

    // Misc
    setFaceDetectionSensitivity(sensitivity: number): void;
    muteSound(mute: boolean): void;
    setZoom(zoom: number): void;
    setFps(fps: number): void;
    fireTrigger(trigger: string): void;
    touchOccurred(touch: { x: number; y: number; touchType: number }): void;
    changeParameterFloat(node: string, component: string, name: string, value: number): void;
    changeParameterBool(node: string, component: string, name: string, value: boolean): void;
    changeParameterVector(node: string, component: string, name: string, x: number, y: number, z: number, w: number): void;
    changeParameterTexture(node: string, component: string, name: string, url: string, mode?: string): Promise<void>;
    setEnvironmentMap(data: ArrayBuffer | string): Promise<void>;
    resetEnvironmentMap(): void;
    setExposure(exposure: number): void;
    setEnvironmentMapIntensity(intensity: number): void;
    setToneMapping(toneMapping: string): void;
    setBloomEnabled(enabled: boolean): void;
    setBloomThreshold(threshold: number): void;
    setBloomStrength(strength: number): void;
    setBloomRadius(radius: number): void;
    setVideoRotation(rotation: number): void;
    initializeFootTracking(): void;
    initializeSegmentation(): void;
    enableAutoframing(enabled: boolean): void;
    processFrame(data: Uint8Array, width: number, height: number, mirror: boolean): void;
    processImage(image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement): void;
    changePreviewElement(element: HTMLElement, pixelRatio?: number): void;
    setWatchTicking(enabled: boolean, precision?: number): void;
  }

  export class ScriptingAPI {
    hasVar(node: string, name: string): boolean;
    getBoolVar(node: string, name: string): boolean;
    getIntVar(node: string, name: string): number;
    getDoubleVar(node: string, name: string): number;
    getStringVar(node: string, name?: number): string;
    setBoolVar(node: string, name: string, value: boolean): void;
    setIntVar(node: string, name: string, value: number): void;
    setDoubleVar(node: string, name: string, value: number): void;
    setStringVar(node: string, name: string, value: string): void;
    deleteVar(node: string, name: string): void;
    clearVars(node: string): void;
  }

  export function initialize(params: DeepARParams): Promise<DeepAR>;

  export const version: string;

  export class NoCameraError extends Error {}
  export class CameraPermissionDeniedError extends Error {}
  export class SwitchEffectCanceled extends Error {}
}
