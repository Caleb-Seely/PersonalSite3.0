"use client";
import { Watch } from 'lucide-react';
import NavMenu from '@/components/nav_menu';
import Footer from '@/components/footer';
import { cameraclickNavLinks } from '@/lib/navigation';
import { SOURCE_LABELS, STORE_LINKS, WALL_REVIEWS, type WallReview } from '@/data/cameraclick-reviews';

// Each card glows softly from the bottom. Fame cards glow cool, shame cards glow warm.
const GLOWS = {
  fame: ['#10B981', '#38BDF8', '#A3E635', '#2DD4BF'],
  shame: ['#F87171', '#FB923C', '#FACC15', '#F472B6'],
};

/** Alternate fame and shame so the wall reads as a mix, not two blocks. */
function interleave(reviews: WallReview[]) {
  const fame = reviews.filter((r) => r.verdict === 'fame');
  const shame = reviews.filter((r) => r.verdict === 'shame');
  const out: WallReview[] = [];
  for (let i = 0; i < Math.max(fame.length, shame.length); i++) {
    if (fame[i]) out.push(fame[i]);
    if (shame[i]) out.push(shame[i]);
  }
  return out;
}

function ReviewCard({ review, index }: { review: WallReview; index: number }) {
  const palette = GLOWS[review.verdict];
  const glow = palette[Math.floor(index / 2) % palette.length];
  const text = review.translation ?? review.text;
  // Emails have paragraphs; render them with a small gap instead of full blank lines.
  const paragraphs = text.split(/\n\s*\n/);
  const details = [
    review.stars ? '★'.repeat(review.stars) + '☆'.repeat(5 - review.stars) : null,
    SOURCE_LABELS[review.source],
    review.language ? `translated from ${review.language}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <figure className="relative mb-5 flex min-h-[15rem] break-inside-avoid flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: '75%',
          opacity: 0.35,
          filter: 'blur(32px)',
          background: `radial-gradient(ellipse 80% 70% at 50% 100%, ${glow}, transparent)`,
        }}
      />
      <blockquote className="relative space-y-2 whitespace-pre-line text-[15px] leading-relaxed text-zinc-200">
        {paragraphs.map((p, i) => (
          <p key={i}>
            {i === 0 && '\u201C'}
            {p}
            {i === paragraphs.length - 1 && '\u201D'}
          </p>
        ))}
      </blockquote>
      <figcaption className="relative mt-6 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300">
          <Watch size={17} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-white">{review.who}</span>
          <span className="block text-xs text-zinc-400">{details}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function ReviewWall() {
  const reviews = interleave(WALL_REVIEWS);

  return (
    <div className="min-h-screen bg-black text-white">
      <NavMenu links={cameraclickNavLinks} />

      <div className="container mx-auto max-w-6xl px-4 pb-16 pt-24">
        <header className="mb-10 max-w-2xl">
          <h1 className="font-serif text-4xl md:text-5xl">Reviews</h1>
          <p className="mt-4 text-zinc-400">
            Real reviews of CameraClick, my Garmin camera remote. Want a
            spot? Leave one on{' '}
            <a href={STORE_LINKS.googlePlay} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 hover:text-[#8DB7F5]">
              Google Play
            </a>{' '}
            or the{' '}
            <a href={STORE_LINKS.connectIq} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 hover:text-[#8DB7F5]">
              Connect IQ store
            </a>
            .
          </p>
        </header>

        <div className="columns-1 gap-5 sm:columns-2 lg:columns-4">
          {reviews.map((review, i) => (
            <ReviewCard key={review.id} review={review} index={i} />
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
