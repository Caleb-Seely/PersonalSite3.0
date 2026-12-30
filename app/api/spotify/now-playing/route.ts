import { NextResponse } from 'next/server';
import { fetchNowPlaying, SpotifyNeedsReconnect, type NowPlaying } from '@/lib/spotify/client';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

// Visitors poll every 30s; share one Spotify lookup per instance for a few seconds.
const RESULT_TTL_MS = 15_000;
let cached: { at: number; value: NowPlaying } | null = null;

// Netlify kills a function at 30s with a bare 502. Give up well before that and answer "offline".
const LOOKUP_DEADLINE_MS = 20_000;

function lookupWithDeadline(): Promise<NowPlaying> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`now-playing lookup passed ${LOOKUP_DEADLINE_MS}ms`)), LOOKUP_DEADLINE_MS);
  });
  return Promise.race([fetchNowPlaying(), deadline]).finally(() => clearTimeout(timer));
}

export async function GET() {
  if (cached && Date.now() - cached.at < RESULT_TTL_MS) {
    return NextResponse.json(cached.value, { headers: NO_STORE });
  }

  try {
    const value = await lookupWithDeadline();
    cached = { at: Date.now(), value };
    return NextResponse.json(value, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof SpotifyNeedsReconnect) {
      console.error('[spotify] Token rejected. Reconnect at /api/spotify/connect?key=…', error.message);
    } else {
      console.error('[spotify] now-playing failed:', error);
    }
    // Visitors just see "nothing playing"; details stay in the function logs.
    const offline: NowPlaying = { status: 'offline' };
    return NextResponse.json(offline, { headers: NO_STORE });
  }
}
