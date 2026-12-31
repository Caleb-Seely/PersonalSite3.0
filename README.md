
## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.



## Spotify "Now Playing"

The card reads your Spotify playback through `/api/spotify/now-playing`. The refresh token lives in
Netlify Blobs (store `spotify`, key `auth`), or in `.spotify-auth.local.json` under `next dev`.

**If the card is stuck on "I'm not listening to anything right now" while music is playing**, Spotify has probably revoked the token
(password change, "sign out everywhere", or removing the app's access). To fix it, open:

    https://calebseely.com/api/spotify/connect?key=<SPOTIFY_CONNECT_KEY>

Approve on Spotify. The callback stores the new token and it's live immediately, with no redeploy.

Setup (once):
- Env vars: `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_CONNECT_KEY` (any long random string).
- Spotify developer dashboard → your app → Redirect URIs:
  `https://calebseely.com/api/spotify/callback` and, for local testing, `http://127.0.0.1:3000/api/spotify/callback`
  (Spotify rejects `localhost`, so use the 127.0.0.1 address for local testing).
