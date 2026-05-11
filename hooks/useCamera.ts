'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { CAMERA_CONSTRAINTS, MOBILE_CAMERA_CONSTRAINTS } from '@/lib/constants';
import { isMobileDevice, supportsWebRTC } from '@/lib/utils';

interface UseCameraOptions {
  onStreamReady?: (stream: MediaStream) => void;
  onError?: (error: string) => void;
  facingMode?: 'user' | 'environment';
}

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean | null;
  startCamera: (facingMode?: 'user' | 'environment') => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
  captureFrame: () => string | null;
  availableDevices: MediaDeviceInfo[];
  currentDeviceId: string | null;
  switchDevice: (deviceId: string) => Promise<void>;
}

export function useCamera({
  onStreamReady,
  onError,
  facingMode: initialFacingMode = 'user',
}: UseCameraOptions = {}): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(initialFacingMode);
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);

  // Enumerate available cameras
  const enumerateDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((d) => d.kind === 'videoinput');
      setAvailableDevices(videoDevices);
    } catch (err) {
      console.warn('Failed to enumerate devices:', err);
    }
  }, []);

  const startCamera = useCallback(
    async (mode?: 'user' | 'environment') => {
      if (!supportsWebRTC()) {
        const msg = 'WebRTC is not supported in your browser';
        setError(msg);
        onError?.(msg);
        return;
      }

      const currentMode = mode || facingMode;

      try {
        setIsLoading(true);
        setError(null);

        // Stop existing stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }

        const isMobile = isMobileDevice();
        const constraints = isMobile
          ? {
              ...MOBILE_CAMERA_CONSTRAINTS,
              video: {
                ...(MOBILE_CAMERA_CONSTRAINTS.video as MediaTrackConstraints),
                facingMode: currentMode,
              },
            }
          : {
              ...CAMERA_CONSTRAINTS,
              video: {
                ...(CAMERA_CONSTRAINTS.video as MediaTrackConstraints),
                facingMode: currentMode,
              },
            };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

        streamRef.current = mediaStream;
        setStream(mediaStream);
        setHasPermission(true);
        setIsActive(true);
        setFacingMode(currentMode);

        // Get current device ID
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (videoTrack) {
          const settings = videoTrack.getSettings();
          setCurrentDeviceId(settings.deviceId || null);
        }

        // Attach to video element
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play();
        }

        await enumerateDevices();
        onStreamReady?.(mediaStream);
      } catch (err) {
        let message = 'Failed to access camera';

        if (err instanceof DOMException) {
          switch (err.name) {
            case 'NotAllowedError':
            case 'PermissionDeniedError':
              message = 'Camera permission denied. Please allow camera access.';
              setHasPermission(false);
              break;
            case 'NotFoundError':
            case 'DevicesNotFoundError':
              message = 'No camera found on this device.';
              break;
            case 'NotReadableError':
            case 'TrackStartError':
              message = 'Camera is already in use by another application.';
              break;
            case 'OverconstrainedError':
              message = 'Camera does not support the requested settings.';
              break;
            default:
              message = err.message || message;
          }
        }

        setError(message);
        onError?.(message);
        setIsActive(false);
      } finally {
        setIsLoading(false);
      }
    },
    [facingMode, enumerateDevices, onStreamReady, onError]
  );

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStream(null);
    setIsActive(false);
  }, []);

  const switchCamera = useCallback(async () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    await startCamera(newMode);
  }, [facingMode, startCamera]);

  const switchDevice = useCallback(
    async (deviceId: string) => {
      try {
        setIsLoading(true);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: deviceId } },
          audio: false,
        });

        streamRef.current = mediaStream;
        setStream(mediaStream);
        setCurrentDeviceId(deviceId);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play();
        }

        onStreamReady?.(mediaStream);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to switch camera';
        setError(message);
        onError?.(message);
      } finally {
        setIsLoading(false);
      }
    },
    [onStreamReady, onError]
  );

  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current) return null;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(videoRef.current, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  }, []);

  // Check initial permission state
  useEffect(() => {
    if (typeof window === 'undefined') return;

    navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((result) => {
        setHasPermission(result.state === 'granted');
        result.onchange = () => {
          setHasPermission(result.state === 'granted');
        };
      })
      .catch(() => {
        // Permissions API not supported
      });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    videoRef,
    stream,
    isActive,
    isLoading,
    error,
    hasPermission,
    startCamera,
    stopCamera,
    switchCamera,
    captureFrame,
    availableDevices,
    currentDeviceId,
    switchDevice,
  };
}
