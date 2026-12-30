"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Quote } from 'lucide-react';
import { trackNavigationClick } from './google-analytics';
import { SOURCE_LABELS, WALL_REVIEWS } from '@/data/cameraclick-reviews';

// Reviews with a hand-picked pullQuote, in the order they sit on the wall.
const QUOTES = WALL_REVIEWS.filter((r) => r.verdict === 'fame' && r.pullQuote);

const ROTATE_MS = 12000;
const FADE_MS = 300;

/** A full-width strip on the home page that rotates through CameraClick pull quotes. */
const ReviewStrip = () => {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (QUOTES.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let fade: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setVisible(false);
      fade = setTimeout(() => {
        setIndex((i) => (i + 1) % QUOTES.length);
        setVisible(true);
      }, FADE_MS);
    }, ROTATE_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(fade);
    };
  }, [paused]);

  if (QUOTES.length === 0) return null;
  const review = QUOTES[index];

  return (
    <div
      className="group relative flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 md:flex-row md:items-center md:gap-6 md:p-6 transition-colors duration-300 hover:border-[#8DB7F5]/60 focus-within:border-[#8DB7F5]/60"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Quote size={24} className="hidden flex-shrink-0 text-[#8DB7F5] md:block" aria-hidden="true" />

      <figure
        className="min-w-0 flex-1 transition-opacity ease-out"
        style={{ opacity: visible ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      >
        {/* Always exactly two lines tall, longer quotes end in an ellipsis, so rotating never moves the page. */}
        <blockquote className="font-serif text-lg md:text-xl text-white leading-snug line-clamp-2 h-[2.75em]">
          &ldquo;{review.pullQuote}&rdquo;
        </blockquote>
        <figcaption className="mt-2 truncate text-sm text-zinc-500">
          {review.stars && (
            <span className="mr-2 tracking-wider text-[#10B981]" aria-label={`${review.stars} out of 5 stars`}>
              {'★'.repeat(review.stars)}
            </span>
          )}
          {review.who} · {SOURCE_LABELS[review.source]} review of CameraClick
        </figcaption>
      </figure>

      <Link
        href="/cameraclick"
        className='inline-flex flex-shrink-0 items-center gap-1.5 text-sm font-medium text-[#8DB7F5] after:absolute after:inset-0 after:rounded-xl after:content-[""] focus:outline-none'
        onClick={() => trackNavigationClick('cameraclick', 'home_doorways')}
      >
        Read all reviews
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  );
};

export default ReviewStrip;
