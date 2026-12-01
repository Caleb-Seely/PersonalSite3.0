// Lists CameraClick reviews that aren't on the Wall of Fame & Shame yet, and prints
// fresh RATING_TOTALS for data/cameraclick-reviews.ts.
//
//   npm run reviews:candidates                 # new reviews with text
//   npm run reviews:candidates -- --since 2026-11-01
//
// Google Play reviews come from the Play Console export bucket (same credentials as the
// earnings dashboard). Connect IQ reviews come from the public store API.
// Reviewer names are never printed, but replies may greet people by name: strip those
// before copying a reply onto the wall.
import { readFileSync } from 'node:fs';
import { Storage } from '@google-cloud/storage';
import { parse } from 'csv-parse/sync';

const CONNECT_IQ_APP = '789012f0-dcb2-46c2-b5b8-ef00a75968fa';
const sinceArg = process.argv.indexOf('--since');
const since = sinceArg > -1 ? process.argv[sinceArg + 1] : '0000-00-00';

const onWall = new Set(
  [...readFileSync(new URL('../data/cameraclick-reviews.ts', import.meta.url), 'utf8').matchAll(/id: '([^']+)'/g)].map((m) => m[1]),
);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  mdash: '—', ndash: '–', hellip: '…', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', aacute: 'á', iacute: 'í',
  oacute: 'ó', uacute: 'ú', ntilde: 'ñ', ccedil: 'ç', uuml: 'ü', ouml: 'ö', auml: 'ä', Uuml: 'Ü', Ouml: 'Ö', Auml: 'Ä',
  szlig: 'ß', iquest: '¿', iexcl: '¡' };
const decode = (s = '') =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(parseInt(e.slice(e[1].toLowerCase() === 'x' ? 2 : 1), e[1].toLowerCase() === 'x' ? 16 : 10)) : ENTITIES[e] ?? m,
  );

async function playReviews() {
  const key = process.env.GCS_SERVICE_ACCOUNT_KEY;
  if (!key) {
    console.warn('GCS_SERVICE_ACCOUNT_KEY not set: skipping Google Play.');
    return [];
  }
  const creds = JSON.parse(Buffer.from(key, 'base64').toString());
  const bucket = new Storage({ credentials: creds, projectId: creds.project_id }).bucket(process.env.GCS_BUCKET_NAME);
  const [files] = await bucket.getFiles({ prefix: 'reviews/' });
  const rows = [];
  for (const file of files) {
    const [buf] = await file.download();
    const text = buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le').slice(1) : buf.toString('utf8');
    rows.push(...parse(text, { columns: true, relax_column_count: true, skip_empty_lines: true }));
  }
  return rows.map((r) => ({
    id: `gp-${r['Review Submit Millis Since Epoch']}`,
    source: 'google-play',
    stars: Number(r['Star Rating']),
    date: r['Review Submit Date and Time'].slice(0, 10),
    context: [r['Reviewer Language'], r['Device'], r['App Version Name'] && `v${r['App Version Name']}`].filter(Boolean).join(' '),
    text: (r['Review Text'] || '').trim(),
    reply: (r['Developer Reply Text'] || '').trim(),
  }));
}

async function connectIqReviews() {
  const out = [];
  for (let start = 0; ; start += 30) {
    const res = await fetch(
      `https://apps.garmin.com/api/appsLibraryExternalServices/api/asw/apps/${CONNECT_IQ_APP}/reviews?startPageIndex=${start}&pageSize=30`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } },
    );
    if (!res.ok) throw new Error(`Connect IQ API ${res.status}`);
    const page = await res.json();
    if (!page.length) break;
    for (const r of page) {
      out.push({
        id: `giq-${r.id.slice(0, 8)}`,
        source: 'connect-iq',
        stars: r.rating,
        date: new Date(r.date).toISOString().slice(0, 10),
        context: r.appExternalVersion ? `v${r.appExternalVersion}` : '',
        text: decode(r.text).trim(),
        reply: decode((r.replies || []).map((x) => x.text || '').join(' ')).trim(),
      });
    }
    if (page.length < 30) break;
  }
  return out;
}

const totals = (reviews) => ({
  fame: reviews.filter((r) => r.stars >= 4).length,
  shame: reviews.filter((r) => r.stars <= 2).length,
  fence: reviews.filter((r) => r.stars === 3).length,
});

const [play, ciq] = await Promise.all([playReviews(), connectIqReviews()]);

const candidates = [...play, ...ciq]
  .filter((r) => r.text && !onWall.has(r.id) && r.date >= since)
  .sort((a, b) => b.date.localeCompare(a.date));

for (const r of candidates) {
  console.log(`\n${r.id}  ${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}  ${r.date}  ${r.source}  ${r.context}`);
  console.log(`  ${r.text.replace(/\n/g, '\n  ')}`);
  if (r.reply) console.log(`  ↳ reply: ${r.reply.replace(/\n/g, ' ')}`);
}
console.log(`\n${candidates.length} candidate(s) not on the wall${since !== '0000-00-00' ? ` since ${since}` : ''}.`);

const today = new Date().toISOString().slice(0, 10);
console.log(`\nRATING_TOTALS for data/cameraclick-reviews.ts:
  asOf: '${today}',
  'google-play': ${JSON.stringify(totals(play)).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ').replace('{', '{ ').replace('}', ' }')},
  'connect-iq': ${JSON.stringify(totals(ciq)).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ').replace('{', '{ ').replace('}', ' }')},`);
