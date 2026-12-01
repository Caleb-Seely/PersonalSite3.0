// Spotify redirects here after you approve on /api/spotify/connect.
// Verifies the state cookie, trades the code for a refresh token, and stores it.
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import {
  clearAccessTokenCache,
  exchangeCode,
  fetchProfileName,
  redirectUriFor,
} from '@/lib/spotify/client';
import { saveSpotifyAuth } from '@/lib/spotify/token-store';

export const dynamic = 'force-dynamic';

const STATE_COOKIE = 'spotify_oauth_state';

function page(title: string, message: string, status: number) {
  const escape = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escape(title)}</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#fff;font-family:system-ui,sans-serif">
<main style="max-width:28rem;padding:2rem;text-align:center"><h1 style="color:#10B981;font-size:1.5rem">${escape(title)}</h1><p style="color:#a1a1aa">${escape(message)}</p><p><a href="/" style="color:#8DB7F5">Back to the site</a></p></main></body></html>`;
  const response = new NextResponse(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
  response.cookies.delete({ name: STATE_COOKIE, path: '/api/spotify' });
  return response;
}

function sameValue(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;
  const state = params.get('state');

  if (!expectedState || !state || !sameValue(state, expectedState)) {
    return page('Link expired', 'Start again from your connect link.', 400);
  }
  if (params.get('error')) {
    return page('Spotify not connected', `Spotify said: ${params.get('error')}`, 400);
  }
  const code = params.get('code');
  if (!code) return page('Spotify not connected', 'No authorization code came back.', 400);

  try {
    const tokens = await exchangeCode(code, redirectUriFor(request));
    if (!tokens.refresh_token) throw new Error('Spotify returned no refresh token');

    const connectedAs = await fetchProfileName(tokens.access_token);
    await saveSpotifyAuth({ refreshToken: tokens.refresh_token, connectedAs, savedAt: new Date().toISOString() });
    clearAccessTokenCache();

    return page('Spotify connected', `Now Playing is live again${connectedAs ? ` as ${connectedAs}` : ''}.`, 200);
  } catch (error) {
    console.error('[spotify] callback failed:', error);
    return page('Spotify not connected', 'Saving the new token failed. Check the function logs.', 500);
  }
}
