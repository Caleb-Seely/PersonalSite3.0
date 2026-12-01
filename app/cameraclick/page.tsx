import type { Metadata } from 'next';
import ReviewWall from '@/components/review-wall';

export const metadata: Metadata = {
  title: 'Wall of Fame & Shame | CameraClick | Caleb Seely',
  description: 'Real reviews of CameraClick, my Garmin camera remote: the glowing, the brutal, and the baffling.',
  openGraph: {
    title: 'CameraClick: Wall of Fame & Shame',
    description: 'Real reviews of CameraClick, my Garmin camera remote: the glowing, the brutal, and the baffling.',
  },
};

export default function CameraClickPage() {
  return <ReviewWall />;
}
