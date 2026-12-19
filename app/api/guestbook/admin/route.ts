// Moderation for the guest book, used by /guestbook/admin.
// Needs "Authorization: Bearer <GUESTBOOK_ADMIN_SECRET>". With no secret set, this only works
// under `next dev`; in production it stays switched off.
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { listEntries, moderateEntry, STATUSES, type EntryStatus } from '@/lib/guestbook/store';

export const dynamic = 'force-dynamic';

function sameValue(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function refuse(request: NextRequest): NextResponse | null {
  const secret = process.env.GUESTBOOK_ADMIN_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'development') return null;
    return NextResponse.json({ error: 'Set GUESTBOOK_ADMIN_SECRET to use moderation.' }, { status: 503 });
  }
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  return sameValue(given, secret) ? null : NextResponse.json({ error: 'Wrong key.' }, { status: 401 });
}

export async function GET(request: NextRequest) {
  const refused = refuse(request);
  if (refused) return refused;
  const [pending, approved, hidden] = await Promise.all(STATUSES.map((s) => listEntries(s)));
  return NextResponse.json({ pending, approved, hidden });
}

const ACTIONS = new Set<string>([...STATUSES, 'delete']);

export async function POST(request: NextRequest) {
  const refused = refuse(request);
  if (refused) return refused;
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === 'string' ? body.id : '';
  const action = typeof body?.action === 'string' ? body.action : '';
  if (!id || !ACTIONS.has(action)) return NextResponse.json({ error: 'Need an id and a valid action.' }, { status: 400 });

  const found = await moderateEntry(id, action as EntryStatus | 'delete');
  return found ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: 'No such entry.' }, { status: 404 });
}
