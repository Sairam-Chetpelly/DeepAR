import { NextRequest, NextResponse } from 'next/server';
import { ImageService } from '@/services/image.service';
import { S3Service } from '@/services/s3.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      fileKey,
      publicUrl,
      removeBackground = false,
      category,
      originalWidth,
      originalHeight,
    } = body;

    if (!fileKey || !publicUrl) {
      return NextResponse.json(
        { success: false, error: 'fileKey and publicUrl are required' },
        { status: 400 }
      );
    }

    // Fetch the uploaded image
    const imageResponse = await fetch(publicUrl);
    if (!imageResponse.ok) {
      throw new Error('Failed to fetch uploaded image');
    }

    const imageArrayBuffer = await imageResponse.arrayBuffer();
    let imageBuffer = Buffer.from(imageArrayBuffer) as Buffer;

    // Validate image
    const validation = await ImageService.validateImage(imageBuffer);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    let processedUrl = publicUrl;
    let thumbnailUrl = publicUrl;

    // Remove background if requested
    if (removeBackground) {
      try {
        imageBuffer = await ImageService.removeBackground(imageBuffer) as Buffer;
      } catch (bgError) {
        console.warn('Background removal failed, using original:', bgError);
        // Continue with original image
      }
    }

    // Optimize for AR
    const optimized = await ImageService.optimizeForAR(imageBuffer, {
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 90,
      format: 'png',
    });

    // Upload processed image
    const processedKey = fileKey.replace('originals', 'processed').replace(/\.[^.]+$/, '.png');
    processedUrl = await S3Service.uploadBuffer(
      processedKey,
      optimized.buffer,
      'image/png',
      {
        category: category || 'unknown',
        originalWidth: String(originalWidth || optimized.width),
        originalHeight: String(originalHeight || optimized.height),
      }
    );

    // Generate and upload thumbnail
    const thumbnailBuffer = await ImageService.generateThumbnail(optimized.buffer, 300);
    const thumbnailKey = fileKey
      .replace('originals', 'thumbnails')
      .replace(/\.[^.]+$/, '-thumb.png');
    thumbnailUrl = await S3Service.uploadBuffer(
      thumbnailKey,
      thumbnailBuffer,
      'image/png'
    );

    return NextResponse.json({
      success: true,
      processedUrl,
      thumbnailUrl,
      width: optimized.width,
      height: optimized.height,
      hasAlpha: optimized.hasAlpha,
    });
  } catch (error) {
    console.error('POST /api/upload/process error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process image' },
      { status: 500 }
    );
  }
}
