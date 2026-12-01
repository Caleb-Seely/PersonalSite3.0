"use client";
import React, { useMemo, useState } from 'react';
import { ChevronDown, Flame, Languages, Star, Trophy } from 'lucide-react';
import NavMenu from '@/components/nav_menu';
import Footer from '@/components/footer';
import BalanceScale from '@/components/balance-scale';
import { cameraclickNavLinks } from '@/lib/navigation';
import { trackEvent } from '@/components/google-analytics';
import {
  RATING_TOTALS,
  SOURCE_LABELS,
  STORE_LINKS,
  WALL_REVIEWS,
  type ReviewSource,
  type Verdict,
  type WallReview,
} from '@/data/cameraclick-reviews';

const VERDICT_STYLE: Record<Verdict, { color: string; border: string; label: string; Icon: typeof Trophy }> = {
  fame: { color: 'text-[#10B981]', border: 'hover:border-[#10B981]/50', label: 'Fame', Icon: Trophy },
  shame: { color: 'text-[#F87171]', border: 'hover:border-[#F87171]/50', label: 'Shame', Icon: Flame },
};

type SourceFilter = ReviewSource | 'all';

function formatMonth(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function Stars({ count, verdict }: { count: number; verdict: Verdict }) {
  return (
    <span className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={14}
          className={i <= count ? VERDICT_STYLE[verdict].color : 'text-zinc-700'}
          fill="currentColor"
          strokeWidth={0}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review, index }: { review: WallReview; index: number }) {
  const [translated, setTranslated] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const style = VERDICT_STYLE[review.verdict];
  const text = translated && review.translation ? review.translation : review.text;
  const reply = translated && review.replyTranslation ? review.replyTranslation : review.reply;

  return (
    <article
      className={`relative rounded-xl border border-zinc-800 bg-zinc-900/80 p-5 transition-colors ${style.border} motion-safe:animate-[rise_450ms_ease-out_both]`}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      {review.note && (
        <p className="absolute -top-3 right-4 rotate-2 rounded-sm bg-[#FFAB5B] px-2 py-1 text-xs font-semibold text-black shadow-md">
          Caleb: {review.note}
        </p>
      )}

      <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
        {review.stars && <Stars count={review.stars} verdict={review.verdict} />}
        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-zinc-400">{SOURCE_LABELS[review.source]}</span>
        <time dateTime={review.date}>{formatMonth(review.date)}</time>
      </header>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[-0.35em] right-4 select-none font-serif text-8xl leading-none opacity-10 ${style.color}`}
      >
        ”
      </span>
      <blockquote className="relative">
        <p className="whitespace-pre-line text-[15px] leading-relaxed text-zinc-100">{text}</p>
      </blockquote>
      <p className="mt-3 text-xs text-zinc-500">— {review.who}</p>

      {(review.translation || review.reply) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {review.translation && (
            <button
              type="button"
              onClick={() => {
                setTranslated(!translated);
                trackEvent('review_translate', 'review_wall', review.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300 transition-colors hover:bg-zinc-700"
            >
              <Languages size={13} />
              {translated ? `Show original ${review.language}` : `Translate from ${review.language}`}
            </button>
          )}
          {review.reply && (
            <button
              type="button"
              aria-expanded={replyOpen}
              onClick={() => {
                setReplyOpen(!replyOpen);
                if (!replyOpen) trackEvent('review_reply_open', 'review_wall', review.id);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1 text-xs text-[#8DB7F5] transition-colors hover:bg-zinc-700"
            >
              Caleb replied
              <ChevronDown size={13} className={`transition-transform duration-300 ${replyOpen ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      )}

      {review.reply && (
        <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${replyOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
          <div className="overflow-hidden">
            <p className="mt-3 border-l-2 border-[#8DB7F5]/60 pl-3 text-sm leading-relaxed text-zinc-300">{reply}</p>
          </div>
        </div>
      )}
    </article>
  );
}

function Column({ verdict, reviews, wide }: { verdict: Verdict; reviews: WallReview[]; wide: boolean }) {
  const { color, label, Icon } = VERDICT_STYLE[verdict];
  return (
    <section aria-labelledby={`${verdict}-heading`}>
      <h2 id={`${verdict}-heading`} className={`mb-5 flex items-center gap-2 font-serif text-3xl font-bold ${color}`}>
        <Icon size={26} />
        {label}
        <span className="ml-1 font-sans text-sm font-normal text-zinc-500">{reviews.length}</span>
      </h2>
      {reviews.length === 0 ? (
        <p className="text-sm text-zinc-500">Nothing from this source yet.</p>
      ) : (
        <div className={`grid gap-6 ${wide ? 'md:grid-cols-2' : ''}`}>
          {reviews.map((review, i) => (
            <ReviewCard key={review.id} review={review} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
      active ? 'bg-white text-black' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
    }`}
  >
    {children}
  </button>
);

export default function ReviewWall() {
  const [view, setView] = useState<Verdict | null>(null);
  const [source, setSource] = useState<SourceFilter>('all');

  const sources = useMemo(() => Array.from(new Set(WALL_REVIEWS.map((r) => r.source))), []);
  const visible = WALL_REVIEWS.filter((r) => source === 'all' || r.source === source);
  const fame = visible.filter((r) => r.verdict === 'fame');
  const shame = visible.filter((r) => r.verdict === 'shame');

  // The scale weighs every rating in the stores, not just the featured ones.
  const totals = useMemo(() => {
    const stores: Array<'google-play' | 'connect-iq'> =
      source === 'google-play' || source === 'connect-iq' ? [source] : ['google-play', 'connect-iq'];
    return stores.reduce<{ fame: number; shame: number; fence: number }>(
      (sum, s) => ({
        fame: sum.fame + RATING_TOTALS[s].fame,
        shame: sum.shame + RATING_TOTALS[s].shame,
        fence: sum.fence + RATING_TOTALS[s].fence,
      }),
      { fame: 0, shame: 0, fence: 0 },
    );
  }, [source]);
  const allRatings = totals.fame + totals.shame + totals.fence;

  const pick = (verdict: Verdict) => {
    const next = view === verdict ? null : verdict;
    setView(next);
    trackEvent('verdict_filter', 'review_wall', next ?? 'both');
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <NavMenu links={cameraclickNavLinks} />

      <div className="container mx-auto max-w-6xl px-4 pb-16 pt-24">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">CameraClick</p>
          <h1 className="mt-3 font-serif text-4xl font-bold md:text-6xl">
            Wall of <span className="text-[#10B981]">Fame</span> &amp; <span className="text-[#F87171]">Shame</span>
          </h1>
          <p className="mt-5 text-zinc-400">
            CameraClick turns a Garmin watch into a shutter button for your phone&apos;s own camera. {allRatings} people
            have rated it, and they&apos;re split almost exactly down the middle. These are my favorites from both sides.
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-md">
          <BalanceScale fame={totals.fame} shame={totals.shame} fence={totals.fence} active={view} onPick={pick} />
          <p className="mt-1 text-center text-xs text-zinc-600">Tap a side to filter. Ratings as of {formatMonth(RATING_TOTALS.asOf)}.</p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <Chip active={view === null} onClick={() => setView(null)}>Both sides</Chip>
          <Chip active={view === 'fame'} onClick={() => pick('fame')}>Fame</Chip>
          <Chip active={view === 'shame'} onClick={() => pick('shame')}>Shame</Chip>
          <span className="mx-2 hidden h-5 w-px bg-zinc-800 sm:block" />
          <Chip active={source === 'all'} onClick={() => setSource('all')}>All sources</Chip>
          {sources.map((s) => (
            <Chip key={s} active={source === s} onClick={() => setSource(s)}>
              {SOURCE_LABELS[s]}
            </Chip>
          ))}
        </div>

        {/* Keyed so the cards replay their entrance when the filters change */}
        <div key={`${view}-${source}`} className={`mt-12 grid gap-12 ${view === null ? 'md:grid-cols-2' : ''}`}>
          {view !== 'shame' && <Column verdict="fame" reviews={fame} wide={view === 'fame'} />}
          {view !== 'fame' && <Column verdict="shame" reviews={shame} wide={view === 'shame'} />}
        </div>

        <aside className="mx-auto mt-20 max-w-xl rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
          <p className="font-serif text-2xl font-bold">Want a spot on the wall?</p>
          <p className="mt-2 text-sm text-zinc-400">Leave a review, good or bad. The best ones end up here.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={STORE_LINKS.googlePlay}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#10B981] px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-[#34d399]"
            >
              Google Play
            </a>
            <a
              href={STORE_LINKS.connectIq}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#8DB7F5] px-5 py-2 text-sm font-semibold text-[#8DB7F5] transition-colors hover:bg-[#8DB7F5] hover:text-black"
            >
              Connect IQ store
            </a>
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
