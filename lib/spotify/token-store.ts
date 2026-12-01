// Where the Spotify refresh token lives.
//
// Production: Netlify Blobs (site-wide store), written by /api/spotify/callback whenever
// you reconnect, so fixing a revoked token never needs an env-var edit or a redeploy.
// Local dev (`next dev`, no Netlify context): a gitignored JSON file in the project root.
// Last resort: the SPOTIFY_REFRESH_TOKEN env var, from before this store existed.
import { getStore } from '@netlify/blobs';
import { promises as fs } from 'fs';
import path from 'path';

export interface SpotifyAuth {
  refreshToken: string;
  connectedAs?: string;
  savedAt: string;
}

const STORE_NAME = 'spotify';
const AUTH_KEY = 'auth';
const LOCAL_FILE = path.join(process.cwd(), '.spotify-auth.local.json');

function blobStore() {
  try {
    return getStore({ name: STORE_NAME, consistency: 'strong' });
  } catch (error) {
    // Thrown outside Netlify (e.g. plain `next dev`), where there's no Blobs context.
    if (error instanceof Error && error.name === 'MissingBlobsEnvironmentError') return null;
    throw error;
  }
}

const isDev = process.env.NODE_ENV === 'development';

export async function readSpotifyAuth(): Promise<SpotifyAuth | null> {
  const store = blobStore();
  if (store) {
    const saved = (await store.get(AUTH_KEY, { type: 'json' })) as SpotifyAuth | null;
    if (saved?.refreshToken) return saved;
  } else if (isDev) {
    try {
      const saved = JSON.parse(await fs.readFile(LOCAL_FILE, 'utf8')) as SpotifyAuth;
      if (saved?.refreshToken) return saved;
    } catch {
      // no local token yet
    }
  }

  const envToken = process.env.SPOTIFY_REFRESH_TOKEN;
  return envToken ? { refreshToken: envToken, savedAt: 'env' } : null;
}

export async function saveSpotifyAuth(auth: SpotifyAuth): Promise<void> {
  const store = blobStore();
  if (store) {
    await store.setJSON(AUTH_KEY, auth);
    return;
  }
  if (isDev) {
    await fs.writeFile(LOCAL_FILE, JSON.stringify(auth, null, 2), { mode: 0o600 });
    return;
  }
  throw new Error('No token storage available: Netlify Blobs is not configured');
}
