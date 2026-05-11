import type { Metadata } from 'next';
import { GalleryClient } from './GalleryClient';

export const metadata: Metadata = {
  title: 'Jewelry Gallery',
  description: 'Browse our complete jewelry collection and try them on in AR.',
};

export default function GalleryPage() {
  return <GalleryClient />;
}
