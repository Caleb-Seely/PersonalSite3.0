// Logs visits from bots, crawlers and AI agents for the /bots page.
// Detection is a User-Agent check; the write happens in /api/bot-log after the response is sent,
// so bots and people never wait on it. Ordinary visitors are not logged at all.
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { classifyBot } from '@/lib/bot-log/bots';

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const userAgent = request.headers.get('user-agent');
  if (classifyBot(userAgent)) {
    event.waitUntil(
      fetch(new URL('/api/bot-log', request.nextUrl.origin), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-bot-log-secret': process.env.BOT_LOG_SECRET ?? '',
        },
        body: JSON.stringify({ userAgent, path: request.nextUrl.pathname }),
      }).catch(() => {}),
    );
  }
  return NextResponse.next();
}

export const config = {
  // Every page plus robots.txt, sitemap.xml and the resume; not the API, build assets or images.
  matcher: ['/((?!api/|_next/|img/|my-favicon/|favicon.ico).*)'],
};
