// Called by proxy.ts when a bot loads a page. Re-checks the User-Agent here, so only
// recognised bots can be written, and checks BOT_LOG_SECRET when one is set.
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { classifyBot } from '@/lib/bot-log/bots';
import { cleanPath, recordVisit } from '@/lib/bot-log/store';

export const dynamic = 'force-dynamic';

function sameValue(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(request: NextRequest) {
  const secret = process.env.BOT_LOG_SECRET;
  if (secret && !sameValue(request.headers.get('x-bot-log-secret') ?? '', secret)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const bot = classifyBot(typeof body?.userAgent === 'string' ? body.userAgent.slice(0, 500) : null);
  const path = cleanPath(body?.path);
  if (!bot || !path) return NextResponse.json({ error: 'not a bot visit' }, { status: 400 });

  try {
    await recordVisit(bot, path);
  } catch (error) {
    console.error('bot-log: could not record visit', error);
    return NextResponse.json({ error: 'storage unavailable' }, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}
