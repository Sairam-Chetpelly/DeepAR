import sharp from 'sharp';

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  hasAlpha: boolean;
}

export class ImageService {
  /**
   * Remove background from image using remove.bg API
   */
  static async removeBackground(imageBuffer: Buffer): Promise<Buffer> {
    const apiKey = process.env.REMOVE_BG_API_KEY;
    if (!apiKey) {
      throw new Error('REMOVE_BG_API_KEY is not configured');
    }

    const formData = new FormData();
    const blob = new Blob([imageBuffer as unknown as ArrayBuffer], { type: 'image/png' });
    formData.append('image_file', blob, 'image.png');
    formData.append('size', 'auto');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Background removal failed: ${error}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer) as Buffer;
  }

  /**
   * Optimize image for AR overlay use
   */
  static async optimizeForAR(
    imageBuffer: Buffer,
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      format?: 'png' | 'webp' | 'jpeg';
    } = {}
  ): Promise<ProcessedImage> {
    const {
      maxWidth = 1024,
      maxHeight = 1024,
      quality = 90,
      format = 'png',
    } = options;

    let pipeline = sharp(imageBuffer)
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      });

    if (format === 'png') {
      pipeline = pipeline.png({ quality, compressionLevel: 6 });
    } else if (format === 'webp') {
      pipeline = pipeline.webp({ quality, lossless: false });
    } else {
      pipeline = pipeline.jpeg({ quality, progressive: true });
    }

    const outputBuffer = await pipeline.toBuffer();
    const metadata = await sharp(outputBuffer).metadata();

    return {
      buffer: outputBuffer,
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || format,
      hasAlpha: metadata.hasAlpha || false,
    };
  }

  /**
   * Generate thumbnail
   */
  static async generateThumbnail(
    imageBuffer: Buffer,
    size = 300
  ): Promise<Buffer> {
    return sharp(imageBuffer)
      .resize(size, size, {
        fit: 'cover',
        position: 'center',
      })
      .png({ quality: 80 })
      .toBuffer();
  }

  /**
   * Convert image to PNG with transparency
   */
  static async convertToPNG(imageBuffer: Buffer): Promise<Buffer> {
    return sharp(imageBuffer).png().toBuffer();
  }

  /**
   * Get image metadata
   */
  static async getMetadata(imageBuffer: Buffer): Promise<sharp.Metadata> {
    return sharp(imageBuffer).metadata();
  }

  /**
   * Validate image dimensions and format
   */
  static async validateImage(
    imageBuffer: Buffer
  ): Promise<{ valid: boolean; error?: string; metadata?: sharp.Metadata }> {
    try {
      const metadata = await sharp(imageBuffer).metadata();

      if (!metadata.width || !metadata.height) {
        return { valid: false, error: 'Could not read image dimensions' };
      }

      if (metadata.width < 50 || metadata.height < 50) {
        return { valid: false, error: 'Image is too small (minimum 50x50 pixels)' };
      }

      if (metadata.width > 8000 || metadata.height > 8000) {
        return { valid: false, error: 'Image is too large (maximum 8000x8000 pixels)' };
      }

      return { valid: true, metadata };
    } catch {
      return { valid: false, error: 'Invalid or corrupted image file' };
    }
  }

  /**
   * Add padding to image (useful for jewelry with transparent backgrounds)
   */
  static async addPadding(
    imageBuffer: Buffer,
    paddingPercent = 10
  ): Promise<Buffer> {
    const metadata = await sharp(imageBuffer).metadata();
    const width = metadata.width || 0;
    const height = metadata.height || 0;

    const paddingX = Math.round(width * (paddingPercent / 100));
    const paddingY = Math.round(height * (paddingPercent / 100));

    return sharp(imageBuffer)
      .extend({
        top: paddingY,
        bottom: paddingY,
        left: paddingX,
        right: paddingX,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();
  }
}
