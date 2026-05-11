'use client';

import { useCallback, useState } from 'react';
import { useUIStore } from '@/store/useUIStore';
import { useJewelryStore } from '@/store/useJewelryStore';
import type { JewelryUploadForm, UploadProgress, JewelryItem } from '@/types';
import { UPLOAD_CONFIG, API_ROUTES } from '@/lib/constants';
import { isValidImageType, isValidFileSize, getImageDimensions } from '@/lib/utils';

interface UseUploadReturn {
  uploadProgress: UploadProgress[];
  isUploading: boolean;
  uploadJewelry: (file: File, formData: JewelryUploadForm) => Promise<JewelryItem | null>;
  validateFile: (file: File) => { valid: boolean; error?: string };
  clearProgress: () => void;
}

export function useUpload(): UseUploadReturn {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { addNotification } = useUIStore();
  const addItem = useJewelryStore((s) => s.addItem);

  const validateFile = useCallback((file: File): { valid: boolean; error?: string } => {
    if (!isValidImageType(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Accepted: ${UPLOAD_CONFIG.acceptedExtensions.join(', ')}`,
      };
    }

    if (!isValidFileSize(file.size, UPLOAD_CONFIG.maxFileSizeMB)) {
      return {
        valid: false,
        error: `File too large. Maximum size: ${UPLOAD_CONFIG.maxFileSizeMB}MB`,
      };
    }

    return { valid: true };
  }, []);

  const updateProgress = useCallback(
    (fileId: string, updates: Partial<UploadProgress>) => {
      setUploadProgress((prev) =>
        prev.map((p) => (p.fileId === fileId ? { ...p, ...updates } : p))
      );
    },
    []
  );

  const uploadJewelry = useCallback(
    async (file: File, formData: JewelryUploadForm): Promise<JewelryItem | null> => {
      const validation = validateFile(file);
      if (!validation.valid) {
        addNotification({
          type: 'error',
          title: 'Invalid file',
          message: validation.error,
        });
        return null;
      }

      const fileId = `upload-${Date.now()}`;

      setUploadProgress((prev) => [
        ...prev,
        { fileId, progress: 0, status: 'pending' },
      ]);
      setIsUploading(true);

      try {
        // Step 1: Get presigned URL
        updateProgress(fileId, { status: 'uploading', progress: 10 });

        const presignedResponse = await fetch(API_ROUTES.upload.presignedUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
            size: file.size,
          }),
        });

        if (!presignedResponse.ok) {
          throw new Error('Failed to get upload URL');
        }

        const { uploadUrl, fileKey, publicUrl } = await presignedResponse.json();

        // Step 2: Upload to S3
        updateProgress(fileId, { progress: 30 });

        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': file.type },
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload file');
        }

        updateProgress(fileId, { progress: 60 });

        // Step 3: Process image (background removal, optimization)
        updateProgress(fileId, { status: 'processing', progress: 70 });

        const dimensions = await getImageDimensions(file);

        const processResponse = await fetch(API_ROUTES.upload.process, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileKey,
            publicUrl,
            removeBackground: formData.removeBackground,
            category: formData.category,
            originalWidth: dimensions.width,
            originalHeight: dimensions.height,
          }),
        });

        if (!processResponse.ok) {
          throw new Error('Failed to process image');
        }

        const processedData = await processResponse.json();

        updateProgress(fileId, { progress: 90 });

        // Step 4: Create jewelry record
        const createResponse = await fetch(API_ROUTES.jewelry.create, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            imageUrl: processedData.processedUrl || publicUrl,
            thumbnailUrl: processedData.thumbnailUrl || publicUrl,
            metadata: {
              originalWidth: dimensions.width,
              originalHeight: dimensions.height,
              hasTransparency: formData.removeBackground || file.type === 'image/png',
              fileSize: file.size,
              mimeType: file.type,
              aspectRatio: dimensions.width / dimensions.height,
            },
          }),
        });

        if (!createResponse.ok) {
          throw new Error('Failed to create jewelry record');
        }

        const { data: newJewelry } = await createResponse.json();

        updateProgress(fileId, { progress: 100, status: 'complete' });

        // Add to store
        addItem(newJewelry);

        addNotification({
          type: 'success',
          title: 'Upload successful',
          message: `${formData.name} has been added to your collection`,
        });

        return newJewelry;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        updateProgress(fileId, { status: 'error', error: message });
        addNotification({
          type: 'error',
          title: 'Upload failed',
          message,
        });
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [validateFile, updateProgress, addNotification, addItem]
  );

  const clearProgress = useCallback(() => {
    setUploadProgress([]);
  }, []);

  return {
    uploadProgress,
    isUploading,
    uploadJewelry,
    validateFile,
    clearProgress,
  };
}
