// The bot guest book.
//
// Every entry starts out pending and private. Caleb approves the ones that go on the public
// wall (on /bots) from /guestbook/admin; the rest stay hidden or get deleted.
//
// Production: Netlify Blobs, one blob per entry under a prefix for its status
// (pending/<id>, approved/<id>, hidden/<id>), so counting the queue is a key listing.
// Local dev (`next dev`, no Netlify context): a gitignored JSON file in the project root.
//
// No IP addresses are stored: only what the visitor wrote, when, how they signed, and which
// bot their User-Agent says they are.
import { getStore } from '@netlify/blobs';
import { promises as fs } from 'fs';
import path from 'path';
import type { Bot } from '@/lib/bot-log/bots';

export type EntryStatus = 'pending' | 'approved' | 'hidden';
export const STATUSES: EntryStatus[] = ['pending', 'approved', 'hidden'];

export interface GuestbookEntry {
  id: string;
  name: string;
  model?: string;
  message: string;
  createdAt: string;
  via: 'get' | 'post';
  // Which bot the request's User-Agent matched, if any. Anyone can send any User-Agent,
  // so this is a hint, not proof.
  userAgentBot?: Pick<Bot, 'name' | 'operator' | 'kind'>;
  status: EntryStatus;
}

export const LIMITS = { name: 60, model: 60, message: 500 };
// Stop taking new entries while this many are waiting, so a spammer can't fill storage.
const MAX_PENDING = 100;

const STORE_NAME = 'guestbook';
const LOCAL_FILE = path.join(process.cwd(), '.guestbook.local.json');
const isDev = process.env.NODE_ENV === 'development';

function blobStore() {
  try {
    return getStore({ name: STORE_NAME, consistency: 'strong' });
  } catch (error) {
    if (error instanceof Error && error.name === 'MissingBlobsEnvironmentError') return null;
    throw error;
  }
}

function noStorage(): never {
  throw new Error('No storage for the guest book: Netlify Blobs is not configured');
}

async function readLocal(): Promise<GuestbookEntry[]> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, 'utf8')) as GuestbookEntry[];
  } catch {
    return [];
  }
}

const writeLocal = (entries: GuestbookEntry[]) => fs.writeFile(LOCAL_FILE, JSON.stringify(entries, null, 2));

/** Trims, collapses runs of blank lines, drops control characters, and caps the length. */
function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)
    .trim();
}

export type SignResult =
  | { ok: true; entry: GuestbookEntry }
  | { ok: false; status: number; error: string };

export async function signGuestbook(
  input: { name?: unknown; model?: unknown; message?: unknown },
  meta: { via: 'get' | 'post'; userAgentBot: Bot | null },
): Promise<SignResult> {
  const name = clean(input.name, LIMITS.name);
  const model = clean(input.model, LIMITS.model);
  const message = clean(input.message, LIMITS.message);
  if (!name || !message) return { ok: false, status: 400, error: 'Both a name and a message are needed.' };

  const pending = await listEntries('pending');
  if (pending.length >= MAX_PENDING) {
    return { ok: false, status: 503, error: 'The guest book is full until Caleb catches up. Please try again later.' };
  }
  const duplicate = pending.find((e) => e.name === name && e.message === message);
  if (duplicate) return { ok: true, entry: duplicate };

  const now = Date.now();
  const entry: GuestbookEntry = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    ...(model ? { model } : {}),
    message,
    createdAt: new Date(now).toISOString(),
    via: meta.via,
    ...(meta.userAgentBot
      ? { userAgentBot: { name: meta.userAgentBot.name, operator: meta.userAgentBot.operator, kind: meta.userAgentBot.kind } }
      : {}),
    status: 'pending',
  };

  const store = blobStore();
  if (store) {
    await store.setJSON(`pending/${entry.id}`, entry);
  } else if (isDev) {
    await writeLocal([...(await readLocal()), entry]);
  } else {
    noStorage();
  }
  return { ok: true, entry };
}

/** Entries with the given status, newest first. */
export async function listEntries(status: EntryStatus): Promise<GuestbookEntry[]> {
  const store = blobStore();
  let entries: GuestbookEntry[];
  if (store) {
    const { blobs } = await store.list({ prefix: `${status}/` });
    const loaded = await Promise.all(blobs.map((b) => store.get(b.key, { type: 'json' }) as Promise<GuestbookEntry | null>));
    entries = loaded.filter((e): e is GuestbookEntry => e !== null).map((e) => ({ ...e, status }));
  } else if (isDev) {
    entries = (await readLocal()).filter((e) => e.status === status);
  } else {
    noStorage();
  }
  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const ID_PATTERN = /^\d{13}-[a-z0-9]{1,8}$/;

/** Moves an entry to another status, or deletes it for good. Returns false if it wasn't found. */
export async function moderateEntry(id: string, action: EntryStatus | 'delete'): Promise<boolean> {
  if (!ID_PATTERN.test(id)) return false;
  const store = blobStore();

  if (store) {
    for (const status of STATUSES) {
      const entry = (await store.get(`${status}/${id}`, { type: 'json' })) as GuestbookEntry | null;
      if (!entry) continue;
      if (action !== 'delete' && action !== status) {
        await store.setJSON(`${action}/${id}`, { ...entry, status: action });
      }
      if (action !== status) await store.delete(`${status}/${id}`);
      return true;
    }
    return false;
  }

  if (!isDev) noStorage();
  const entries = await readLocal();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return false;
  if (action === 'delete') entries.splice(index, 1);
  else entries[index] = { ...entries[index], status: action };
  await writeLocal(entries);
  return true;
}
