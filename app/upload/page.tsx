import type { Metadata } from 'next';
import { UploadClient } from './UploadClient';

export const metadata: Metadata = {
  title: 'Upload Jewelry',
  description: 'Upload your jewelry images to try them on in AR.',
};

export default function UploadPage() {
  return <UploadClient />;
}
