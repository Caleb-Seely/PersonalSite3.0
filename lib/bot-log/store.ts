// Where bot visits are kept.
//
// Production: Netlify Blobs. Every visit is its own blob, with everything we need packed into
// the key (hits/<day>/<bot>/<time>.<random>.<path>), so concurrent visits never overwrite one
// another and reading a day back is a single list() call with no per-blob fetches.
// The first time a bot is ever seen is kept separately (first/<bot>), written once.
// Local dev (`next dev`, no Netlify context): a gitignored JSON-lines file in the project root.
//
// Nothing about the visitor is stored except which bot it was, when, and which path it read.
import { getStore } from '@netlify/blobs';
import { promises as fs } from 'fs';
import path from 'path';
import type { Bot } from './bots';

const STORE_NAME = 'bot-log';
const LOCAL_FILE = path.join(process.cwd(), '.bot-log.local.jsonl');
const isDev = process.env.NODE_ENV === 'development';

export const WINDOW_DAYS = 30;

interface Hit {
  day: string; // YYYY-MM-DD, UTC
  botId: string;
  ts: number;
  path: string;
}

interface LocalLine extends Hit {
  bot: Bot;
}

export interface BotSummary extends Bot {
  visits: number;
  lastSeen: string;
  firstSeen: string;
  daily: number[]; // oldest first, WINDOW_DAYS long
  topPaths: { path: string; visits: number }[];
}

export interface BotLog {
  days: string[];
  bots: BotSummary[];
  totalVisits: number;
}

function blobStore() {
  try {
    return getStore({ name: STORE_NAME });
  } catch (error) {
    if (error instanceof Error && error.name === 'MissingBlobsEnvironmentError') return null;
    throw error;
  }
}

const toBase64Url = (s: string) => Buffer.from(s, 'utf8').toString('base64url');
const fromBase64Url = (s: string) => Buffer.from(s, 'base64url').toString('utf8');

export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.startsWith('/')) return null;
  return raw.slice(0, 200);
}

export async function recordVisit(bot: Bot, visitPath: string): Promise<void> {
  const ts = Date.now();
  const day = new Date(ts).toISOString().slice(0, 10);
  const store = blobStore();

  if (store) {
    const rand = Math.random().toString(36).slice(2, 8);
    await Promise.all([
      store.set(`hits/${day}/${bot.id}/${ts}.${rand}.${toBase64Url(visitPath)}`, ''),
      // Bot details ride along with "first seen", so unknown bots keep their name and kind.
      store.setJSON(`first/${bot.id}`, { ...bot, firstSeen: new Date(ts).toISOString() }, { onlyIfNew: true }),
    ]);
    return;
  }
  if (isDev) {
    const line: LocalLine = { day, botId: bot.id, ts, path: visitPath, bot };
    await fs.appendFile(LOCAL_FILE, JSON.stringify(line) + '\n');
    return;
  }
  throw new Error('No storage for the bot log: Netlify Blobs is not configured');
}

function lastDays(n: number): string[] {
  const today = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
  return Array.from({ length: n }, (_, i) => new Date(today - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

function parseKey(key: string): Hit | null {
  // hits/<day>/<bot>/<ts>.<rand>.<path>
  const [, day, botId, rest] = key.split('/');
  if (!day || !botId || !rest) return null;
  const [ts, , encodedPath = ''] = rest.split('.');
  return { day, botId, ts: Number(ts), path: encodedPath ? fromBase64Url(encodedPath) : '/' };
}

async function loadHits(days: string[]): Promise<{ hits: Hit[]; bots: Map<string, Bot & { firstSeen: string }> }> {
  const bots = new Map<string, Bot & { firstSeen: string }>();
  const store = blobStore();

  if (store) {
    const perDay = await Promise.all(days.map((day) => store.list({ prefix: `hits/${day}/` })));
    const hits = perDay.flatMap(({ blobs }) => blobs.map((b) => parseKey(b.key))).filter((h): h is Hit => h !== null);
    const ids = [...new Set(hits.map((h) => h.botId))];
    const details = await Promise.all(ids.map((id) => store.get(`first/${id}`, { type: 'json' })));
    ids.forEach((id, i) => {
      if (details[i]) bots.set(id, details[i] as Bot & { firstSeen: string });
    });
    return { hits, bots };
  }

  if (!isDev) return { hits: [], bots };
  let text = '';
  try {
    text = await fs.readFile(LOCAL_FILE, 'utf8');
  } catch {
    return { hits: [], bots };
  }
  const lines = text.split('\n').filter(Boolean).map((l) => JSON.parse(l) as LocalLine);
  for (const l of lines) {
    if (!bots.has(l.botId)) bots.set(l.botId, { ...l.bot, firstSeen: new Date(l.ts).toISOString() });
  }
  const window = new Set(days);
  return { hits: lines.filter((l) => window.has(l.day)), bots };
}

export async function readBotLog(): Promise<BotLog> {
  const days = lastDays(WINDOW_DAYS);
  const dayIndex = new Map(days.map((d, i) => [d, i]));
  const { hits, bots } = await loadHits(days);

  const byBot = new Map<string, Hit[]>();
  for (const hit of hits) {
    if (!byBot.has(hit.botId)) byBot.set(hit.botId, []);
    byBot.get(hit.botId)!.push(hit);
  }

  const summaries: BotSummary[] = [];
  for (const [botId, botHits] of byBot) {
    const bot = bots.get(botId) ?? { id: botId, name: botId, operator: 'Unknown', kind: 'other' as const, firstSeen: '' };
    const daily = new Array(days.length).fill(0);
    const paths = new Map<string, number>();
    let last = 0;
    for (const h of botHits) {
      daily[dayIndex.get(h.day) ?? 0]++;
      paths.set(h.path, (paths.get(h.path) ?? 0) + 1);
      last = Math.max(last, h.ts);
    }
    summaries.push({
      ...bot,
      firstSeen: bot.firstSeen || new Date(Math.min(...botHits.map((h) => h.ts))).toISOString(),
      visits: botHits.length,
      lastSeen: new Date(last).toISOString(),
      daily,
      topPaths: [...paths]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([p, visits]) => ({ path: p, visits })),
    });
  }

  summaries.sort((a, b) => b.visits - a.visits || b.lastSeen.localeCompare(a.lastSeen));
  return { days, bots: summaries, totalVisits: hits.length };
}
