// Server-side Spotify access for the "Now Playing" card.
// Tokens never leave the server; visitors only ever see the NowPlaying result.
import { readSpotifyAuth, saveSpotifyAuth } from './token-store';

export const SPOTIFY_SCOPES = ['user-read-currently-playing', 'user-read-recently-played'];

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';

// Every Spotify call gives up after this, so a stalled request can't hang the function.
const SPOTIFY_TIMEOUT_MS = 5_000;

export interface Track {
  songName: string;
  artist: string;
  albumArt: string | null;
  songUrl: string | null;
}

export type NowPlaying =
  | ({ status: 'playing' } & Track)
  | ({ status: 'recent'; playedAt: string } & Track)
  | { status: 'offline' };

/** Thrown when Spotify rejects the stored refresh token. The fix is /api/spotify/connect. */
export class SpotifyNeedsReconnect extends Error {
  constructor(detail: string) {
    super(`Spotify needs reconnecting: ${detail}`);
    this.name = 'SpotifyNeedsReconnect';
  }
}

function basicAuth(): string {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Error('SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET are not set');
  return 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64');
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}

/** Exchanges an authorization code (from the connect flow) for tokens. */
export async function exchangeCode(code: string, redirectUri: string): Promise<TokenResponse> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { Authorization: basicAuth(), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri }),
    cache: 'no-store',
    signal: AbortSignal.timeout(SPOTIFY_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Spotify code exchange failed: ${res.status} ${await res.text()}`);
  return res.json();
}

// Per-instance cache so concurrent visitors don't each trigger a token refresh.
let cachedAccess: { token: string; expiresAt: number } | null = null;

export function clearAccessTokenCache() {
  cachedAccess = null;
}

async function getAccessToken(): Promise<string> {
  if (cachedAccess && cachedAccess.expiresAt - 60_000 > Date.now()) return cachedAccess.token;

  const auth = await readSpotifyAuth();
  if (!auth) throw new SpotifyNeedsReconnect('no refresh token stored');

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { Authorization: basicAuth(), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: auth.refreshToken }),
    cache: 'no-store',
    signal: AbortSignal.timeout(SPOTIFY_TIMEOUT_MS),
  });

  if (!res.ok) {
    const body = await res.text();
    if (res.status === 400 && body.includes('invalid_grant')) throw new SpotifyNeedsReconnect(body);
    throw new Error(`Spotify token refresh failed: ${res.status} ${body}`);
  }

  const data: TokenResponse = await res.json();
  cachedAccess = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };

  // Spotify may rotate the refresh token. Keep the newest one or the old one eventually dies.
  if (data.refresh_token && data.refresh_token !== auth.refreshToken) {
    await saveSpotifyAuth({ ...auth, refreshToken: data.refresh_token, savedAt: new Date().toISOString() });
  }

  return data.access_token;
}

interface SpotifyTrackItem {
  name: string;
  artists?: { name: string }[];
  album?: { images?: { url: string; width: number }[] };
  external_urls?: { spotify?: string };
}

function toTrack(item: SpotifyTrackItem): Track {
  const images = item.album?.images ?? [];
  // Smallest image that's still at least 300px wide; the card shows it at ~96px.
  const art = [...images].sort((a, b) => a.width - b.width).find((img) => img.width >= 300) ?? images[0];
  return {
    songName: item.name,
    artist: (item.artists ?? []).map((a) => a.name).join(', ') || 'Unknown artist',
    albumArt: art?.url ?? null,
    songUrl: item.external_urls?.spotify ?? null,
  };
}

async function spotifyGet(token: string, pathAndQuery: string): Promise<Response> {
  return fetch(`${API}${pathAndQuery}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(SPOTIFY_TIMEOUT_MS),
  });
}

export async function fetchNowPlaying(): Promise<NowPlaying> {
  let token = await getAccessToken();

  let current = await spotifyGet(token, '/me/player/currently-playing');
  if (current.status === 401) {
    // Access token expired early or was revoked; refresh once and retry.
    clearAccessTokenCache();
    token = await getAccessToken();
    current = await spotifyGet(token, '/me/player/currently-playing');
  }

  if (current.status === 200) {
    const data = await current.json();
    if (data?.is_playing && data.currently_playing_type === 'track' && data.item) {
      return { status: 'playing', ...toTrack(data.item) };
    }
  } else if (current.status !== 204) {
    throw new Error(`Spotify currently-playing failed: ${current.status}`);
  }

  // Nothing playing (or a podcast): fall back to the last track played.
  const recent = await spotifyGet(token, '/me/player/recently-played?limit=1');
  if (recent.ok) {
    const data = await recent.json();
    const last = data?.items?.[0];
    if (last?.track) return { status: 'recent', playedAt: last.played_at, ...toTrack(last.track) };
  }
  return { status: 'offline' };
}

export async function fetchProfileName(token: string): Promise<string | undefined> {
  const res = await spotifyGet(token, '/me');
  if (!res.ok) return undefined;
  const me = await res.json();
  return me.display_name || me.id;
}

/**
 * Must match a Redirect URI registered in the Spotify developer dashboard, exactly.
 * Built from the Host header the browser actually used (Next's nextUrl rewrites 127.0.0.1 to
 * localhost in dev, which Spotify rejects and which would also drop the state cookie).
 */
export function redirectUriFor(request: Request): string {
  if (process.env.SPOTIFY_REDIRECT_URI) return process.env.SPOTIFY_REDIRECT_URI;
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host;
  const proto = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
  return `${proto}://${host}/api/spotify/callback`;
}
