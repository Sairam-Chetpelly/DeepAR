import type { Metadata } from 'next';
import { TryOnClient } from './TryOnClient';

export const metadata: Metadata = {
  title: 'Live AR Try-On',
  description:
    'Try on jewelry in real-time using your camera with AI-powered AR face and hand tracking.',
};

export default function TryOnPage() {
  return <TryOnClient />;
}
