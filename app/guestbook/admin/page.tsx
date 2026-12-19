import type { Metadata } from 'next';
import GuestbookAdmin from '@/components/guestbook-admin';

export const metadata: Metadata = {
  title: 'Guest book moderation | Caleb Seely',
  robots: { index: false, follow: false },
};

export default function GuestbookAdminPage() {
  return <GuestbookAdmin />;
}
