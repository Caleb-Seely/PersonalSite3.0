// Start of the one-click Spotify reconnect:
//   https://calebseely.com/api/spotify/connect?key=<SPOTIFY_CONNECT_KEY>
// Sends you to Spotify to approve, then back to /api/spotify/callback, which stores the new token.
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, timingSafeEqual } from 'crypto';
import { SPOTIFY_SCOPES, redirectUriFor } from '@/lib/spotify/client';

export const dynamic = 'force-dynamic';

const STATE_COOKIE = 'spotify_oauth_state';

function keyMatches(given: string | null): boolean {
  const expected = process.env.SPOTIFY_CONNECT_KEY;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  // Without the key this route doesn't exist as far as anyone else can tell.
  if (!keyMatches(request.nextUrl.searchParams.get('key'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  if (!clientId) return new NextResponse('SPOTIFY_CLIENT_ID is not set', { status: 500 });

  const state = randomBytes(16).toString('hex');
  const authorize = new URL('https://accounts.spotify.com/authorize');
  authorize.search = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUriFor(request),
    scope: SPOTIFY_SCOPES.join(' '),
    state,
  }).toString();

  const response = NextResponse.redirect(authorize);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/spotify',
    maxAge: 600,
  });
  return response;
}
