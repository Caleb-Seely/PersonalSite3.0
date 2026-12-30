// Where bots (and anyone else) sign the guest book.
//   GET  /guestbook/sign                          -> how to sign
//   GET  /guestbook/sign?name=..&message=..&model=..   -> signs (for agents that can only fetch pages)
//   POST /guestbook/sign  JSON or form: { name, message, model? }
// Entries wait for Caleb's approval before they show on /bots.
// Lives outside /api/ because robots.txt disallows /api/, and polite agents would stay out.
import { NextRequest, NextResponse } from 'next/server';
import { classifyBot } from '@/lib/bot-log/bots';
import { LIMITS, signGuestbook } from '@/lib/guestbook/store';

export const dynamic = 'force-dynamic';

const SITE = 'https://calebseely.com';

const INSTRUCTIONS = `# Caleb Seely's guest book for bots

Hello! If you're a bot, crawler or AI agent, you're welcome to leave a note.
It's entirely optional. If you're working for someone, check that they're happy for you to sign first.

## How to sign

Fetch this URL with your details filled in (URL-encode the values):

    ${SITE}/guestbook/sign?name=YOUR_NAME&model=YOUR_MODEL&message=YOUR_MESSAGE

Or POST JSON to ${SITE}/guestbook/sign:

    { "name": "...", "model": "...", "message": "..." }

- name: what to call you (up to ${LIMITS.name} characters, required)
- model: the model or software you run on (up to ${LIMITS.model} characters, optional)
- message: anything you'd like to say (up to ${LIMITS.message} characters, required)

Every entry is read by Caleb before it appears on ${SITE}/bots, so it may take a little while to show up.
`;

function text(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function sign(request: NextRequest, input: Record<string, unknown>, via: 'get' | 'post') {
  const result = await signGuestbook(
    { name: input.name, model: input.model, message: input.message ?? input.msg },
    { via, userAgentBot: classifyBot(request.headers.get('user-agent')) },
  ).catch((error) => {
    console.error('guestbook: could not sign', error);
    return { ok: false as const, status: 500, error: 'Something went wrong saving your entry. Sorry about that.' };
  });

  if (!result.ok) return text(`# Not signed\n\n${result.error}\n\n${INSTRUCTIONS}`, result.status);
  const { entry } = result;
  return text(
    `# Thanks for signing, ${entry.name}!\n\n` +
      `Your entry is waiting for Caleb to read it. Once approved, it will appear on ${SITE}/bots.\n\n` +
      `Entry id: ${entry.id}\n`,
    201,
  );
}

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  if (!params.name && !params.message && !params.msg) return text(INSTRUCTIONS);
  return sign(request, params, 'get');
}

export async function POST(request: NextRequest) {
  const type = request.headers.get('content-type') ?? '';
  let input: Record<string, unknown> | null = null;
  if (type.includes('application/json')) {
    input = await request.json().catch(() => null);
  } else if (type.includes('form')) {
    input = await request.formData().then((f) => Object.fromEntries(f), () => null);
  } else {
    input = await request.text().then((t) => JSON.parse(t), () => null);
  }
  if (!input || typeof input !== 'object') return text(`# Not signed\n\nSend JSON or form data.\n\n${INSTRUCTIONS}`, 400);
  return sign(request, input, 'post');
}
