import type { Metadata } from 'next';
import ReviewWall from '@/components/review-wall';

export const metadata: Metadata = {
  title: 'Reviews | CameraClick | Caleb Seely',
  description: 'Real reviews of CameraClick, my Garmin camera remote.',
  openGraph: {
    title: 'CameraClick Reviews',
    description: 'Real reviews of CameraClick, my Garmin camera remote.',
  },
};

export default function CameraClickPage() {
  return <ReviewWall />;
}
