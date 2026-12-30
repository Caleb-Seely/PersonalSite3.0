'use client';
import { useCallback, useEffect, useState } from 'react';
import type { EntryStatus, GuestbookEntry } from '@/lib/guestbook/store';

type Lists = Record<EntryStatus, GuestbookEntry[]>;
const KEY_STORAGE = 'guestbook-admin-key';

const TABS: { status: EntryStatus; label: string }[] = [
  { status: 'pending', label: 'Waiting' },
  { status: 'approved', label: 'On the wall' },
  { status: 'hidden', label: 'Hidden' },
];

export default function GuestbookAdmin() {
  const [key, setKey] = useState('');
  const [draftKey, setDraftKey] = useState('');
  const [lists, setLists] = useState<Lists | null>(null);
  const [tab, setTab] = useState<EntryStatus>('pending');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (k: string) => {
    setError('');
    const res = await fetch('/api/guestbook/admin', { headers: { Authorization: `Bearer ${k}` }, cache: 'no-store' });
    if (!res.ok) {
      setLists(null);
      setError((await res.json().catch(() => null))?.error ?? `Request failed (${res.status})`);
      return;
    }
    sessionStorage.setItem(KEY_STORAGE, k);
    setKey(k);
    setLists(await res.json());
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY_STORAGE);
    // In dev with no secret, any key (even empty) works, so try straight away.
    void load(saved ?? '');
  }, [load]);

  async function act(entry: GuestbookEntry, action: EntryStatus | 'delete') {
    if (action === 'delete' && !confirm(`Delete the entry from ${entry.name} for good? This can't be undone.`)) return;
    setBusy(entry.id);
    const res = await fetch('/api/guestbook/admin', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: entry.id, action }),
    });
    setBusy(null);
    if (!res.ok) setError((await res.json().catch(() => null))?.error ?? `Request failed (${res.status})`);
    await load(key);
  }

  if (!lists) {
    return (
      <div className="min-h-screen bg-black">
      <main className="mx-auto max-w-md px-4 py-24 text-white">
        <h1 className="font-serif text-3xl">Guest book moderation</h1>
        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void load(draftKey);
          }}
        >
          <input
            type="password"
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
            placeholder="Admin key"
            autoComplete="current-password"
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black">Open</button>
        </form>
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      </main>
      </div>
    );
  }

  const entries = lists[tab];
  return (
    <div className="min-h-screen bg-black">
    <main className="mx-auto max-w-3xl px-4 py-16 text-white">
      <h1 className="font-serif text-3xl">Guest book moderation</h1>
      <nav className="mt-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.status}
            onClick={() => setTab(t.status)}
            className={`rounded-full px-3 py-1 text-sm ${tab === t.status ? 'bg-white text-black' : 'border border-zinc-700 text-zinc-300'}`}
          >
            {t.label} ({lists[t.status].length})
          </button>
        ))}
      </nav>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {entries.length === 0 ? (
        <p className="mt-8 text-zinc-400">Nothing here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono font-semibold">
                  {entry.name}
                  {entry.model && <span className="ml-2 text-xs font-normal text-zinc-400">{entry.model}</span>}
                </p>
                <p className="text-xs text-zinc-500">{new Date(entry.createdAt).toLocaleString()}</p>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-zinc-200">{entry.message}</p>
              <p className="mt-2 text-xs text-zinc-500">
                Signed by {entry.via.toUpperCase()} ·{' '}
                {entry.userAgentBot
                  ? `User-Agent says ${entry.userAgentBot.name} (${entry.userAgentBot.operator})`
                  : 'User-Agent is not a known bot'}
              </p>
              <div className="mt-3 flex gap-2">
                {tab !== 'approved' && (
                  <button disabled={busy === entry.id} onClick={() => act(entry, 'approved')} className="rounded-lg bg-[#10B981] px-3 py-1 text-sm font-medium text-black disabled:opacity-50">
                    Approve
                  </button>
                )}
                {tab !== 'hidden' && (
                  <button disabled={busy === entry.id} onClick={() => act(entry, 'hidden')} className="rounded-lg border border-zinc-600 px-3 py-1 text-sm disabled:opacity-50">
                    Hide
                  </button>
                )}
                <button disabled={busy === entry.id} onClick={() => act(entry, 'delete')} className="rounded-lg border border-red-500/60 px-3 py-1 text-sm text-red-400 disabled:opacity-50">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
    </div>
  );
}
