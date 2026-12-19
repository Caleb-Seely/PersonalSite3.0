import { Bot as BotIcon } from 'lucide-react';
import NavMenu from '@/components/nav_menu';
import Footer from '@/components/footer';
import { botsNavLinks } from '@/lib/navigation';
import { KIND_LABELS, type BotKind } from '@/lib/bot-log/bots';
import { WINDOW_DAYS, type BotLog, type BotSummary } from '@/lib/bot-log/store';

const KIND_COLORS: Record<BotKind, string> = {
  'ai-agent': '#A78BFA',
  'ai-search': '#38BDF8',
  'ai-crawler': '#F472B6',
  search: '#10B981',
  social: '#FACC15',
  seo: '#FB923C',
  archive: '#A3E635',
  monitor: '#2DD4BF',
  script: '#94A3B8',
  other: '#F87171',
};

function ago(iso: string, now: number) {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function Sparkline({ daily, color }: { daily: number[]; color: string }) {
  const max = Math.max(...daily, 1);
  return (
    <div className="flex h-10 items-end gap-[2px]" aria-hidden="true">
      {daily.map((n, i) => (
        <span
          key={i}
          className="flex-1 rounded-sm"
          style={{
            height: n ? `${Math.max(12, (n / max) * 100)}%` : '3px',
            background: n ? color : '#27272a',
            opacity: n ? 0.85 : 1,
          }}
        />
      ))}
    </div>
  );
}

function BotCard({ bot, now }: { bot: BotSummary; now: number }) {
  const color = KIND_COLORS[bot.kind];
  return (
    <article className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: '70%',
          opacity: 0.25,
          filter: 'blur(32px)',
          background: `radial-gradient(ellipse 80% 70% at 50% 100%, ${color}, transparent)`,
        }}
      />
      <div className="relative">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-mono text-base font-semibold text-white">{bot.name}</h2>
            <p className="text-xs text-zinc-400">{bot.operator}</p>
          </div>
          <span
            className="shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium"
            style={{ borderColor: `${color}66`, color }}
          >
            {KIND_LABELS[bot.kind]}
          </span>
        </header>

        <p className="mt-4 text-3xl font-semibold tabular-nums text-white">
          {bot.visits.toLocaleString()}
          <span className="ml-2 text-sm font-normal text-zinc-400">visit{bot.visits === 1 ? '' : 's'}</span>
        </p>

        <div className="mt-3">
          <Sparkline daily={bot.daily} color={color} />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 text-xs">
          <div>
            <dt className="text-zinc-500">Last seen</dt>
            <dd className="text-zinc-200">{ago(bot.lastSeen, now)}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">First seen</dt>
            <dd className="text-zinc-200">{shortDate(bot.firstSeen)}</dd>
          </div>
        </dl>

        <div className="mt-4">
          <p className="text-xs text-zinc-500">Favorite pages</p>
          <ul className="mt-1 space-y-0.5">
            {bot.topPaths.map((p) => (
              <li key={p.path} className="flex justify-between gap-3 font-mono text-xs text-zinc-300">
                <span className="truncate">{p.path}</span>
                <span className="shrink-0 tabular-nums text-zinc-500">{p.visits}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function BotLogWall({ log }: { log: BotLog | null }) {
  const now = Date.now();
  const bots = log?.bots ?? [];
  const aiBots = bots.filter((b) => b.kind.startsWith('ai-')).length;

  return (
    <div className="min-h-screen bg-black text-white">
      <NavMenu links={botsNavLinks} />

      <div className="container mx-auto max-w-6xl px-4 pb-16 pt-24">
        <header className="mb-10 max-w-2xl">
          <h1 className="font-serif text-4xl md:text-5xl">Who stopped by</h1>
          <p className="mt-4 text-zinc-400">
            The bots, crawlers and AI agents that read this site in the last {WINDOW_DAYS} days,
            recognised by the name they send with each request. People aren&rsquo;t logged here,
            only bots.
          </p>
        </header>

        {log === null ? (
          <p className="text-zinc-400">The guest log is unavailable right now. Try again in a bit.</p>
        ) : bots.length === 0 ? (
          <p className="text-zinc-400">No bots have stopped by yet. Give them a few days.</p>
        ) : (
          <>
            <dl className="mb-10 grid max-w-xl grid-cols-3 gap-4">
              {[
                ['Visits', log.totalVisits.toLocaleString()],
                ['Different bots', bots.length.toString()],
                ['AI bots', aiBots.toString()],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
                  <dt className="text-xs text-zinc-500">{label}</dt>
                  <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bots.map((bot) => (
                <BotCard key={bot.id} bot={bot} now={now} />
              ))}
            </div>
          </>
        )}

        <p className="mt-12 flex items-center gap-2 text-xs text-zinc-500">
          <BotIcon size={14} />
          Hello, bots. Thanks for stopping by.
        </p>
      </div>

      <Footer />
    </div>
  );
}
