import { NextRequest, NextResponse } from 'next/server';
import { S3Service } from '@/services/s3.service';
import { UPLOAD_CONFIG } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filename, contentType, size } = body;

    // Validation
    if (!filename || !contentType) {
      return NextResponse.json(
        { success: false, error: 'filename and contentType are required' },
        { status: 400 }
      );
    }

    if (!UPLOAD_CONFIG.acceptedMimeTypes.includes(contentType)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid file type. Accepted: ${UPLOAD_CONFIG.acceptedMimeTypes.join(', ')}`,
        },
        { status: 400 }
      );
    }

    if (size && size > UPLOAD_CONFIG.maxFileSizeBytes) {
      return NextResponse.json(
        {
          success: false,
          error: `File too large. Maximum: ${UPLOAD_CONFIG.maxFileSizeMB}MB`,
        },
        { status: 400 }
      );
    }

    const fileKey = S3Service.generateKey('jewelry/originals', filename);
    const result = await S3Service.generatePresignedUploadUrl(fileKey, contentType);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('POST /api/upload/presigned-url error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate upload URL' },
      { status: 500 }
    );
  }
}
