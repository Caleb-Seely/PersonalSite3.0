import type { Metadata } from 'next';
import BotLogWall from '@/components/bot-log-wall';
import { readBotLog } from '@/lib/bot-log/store';
import { listEntries } from '@/lib/guestbook/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Who stopped by | Caleb Seely',
  description: 'The bots, crawlers and AI agents that visited this site in the last 30 days.',
  openGraph: {
    title: 'Who stopped by',
    description: 'The bots, crawlers and AI agents that visited this site in the last 30 days.',
  },
};

export default async function BotsPage() {
  const [log, guestbook] = await Promise.all([
    readBotLog().catch((error) => {
      console.error('bot-log: could not read the log', error);
      return null;
    }),
    listEntries('approved').catch((error) => {
      console.error('guestbook: could not read entries', error);
      return [];
    }),
  ]);
  return <BotLogWall log={log} guestbook={guestbook} />;
}
