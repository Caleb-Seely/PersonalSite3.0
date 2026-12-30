"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SpotifySection from './spotify-section';
import ReviewStrip from './review-strip';
import { trackNavigationClick } from './google-analytics';
import { RUNNING_TIMES } from '@/data/running-times';
import { useStopwatch, formatTimeForDisplay } from '@/lib/use-stopwatch';

// The distances the Pacing card lets you flip between: real PRs only, no interpolation.
const TEASER_LABELS = ['400m', '1500m', '5K', 'Half', 'Full'];
const TEASER_TIMES = RUNNING_TIMES.filter((r) => r.label && TEASER_LABELS.includes(r.label));

// Each one opens its popup on the Projects page (ids match components/projects.tsx).
const FEATURED_PROJECTS = [
  { id: 'team-splits', title: 'TeamSplits', blurb: 'relay race tracker' },
  { id: 'cameraclick', title: 'CameraClick', blurb: 'Garmin camera remote' },
  { id: 'clearshot', title: 'ClearShot', blurb: 'watch camera trigger' },
];

const preloadPacingBanner = () => {
  const img = new window.Image();
  img.src = '/img/Hayward_Banner.webp';
};

// A card whose whole surface is the link (a stretched ::after), while controls inside
// sit above it with `relative z-10` so they stay clickable without nesting interactives.
const doorCard =
  'group relative flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-5 md:p-6 transition-colors duration-300 hover:border-[#8DB7F5]/60 focus-within:border-[#8DB7F5]/60';
const stretchedLink =
  'mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#8DB7F5] after:absolute after:inset-0 after:rounded-xl after:content-[""] focus:outline-none';

const PacingDoor = () => {
  const [label, setLabel] = useState('5K');
  const { displayTime, animateToTime } = useStopwatch();

  // Roll to the picked distance's time, the same stopwatch effect as the Pacing page.
  useEffect(() => {
    const target = TEASER_TIMES.find((r) => r.label === label) ?? TEASER_TIMES[0];
    animateToTime(target.time);
  }, [label, animateToTime]);

  return (
    <div className={doorCard} onMouseEnter={preloadPacingBanner}>
      <h3 className="font-serif text-2xl text-white">How fast can I run?</h3>

      <div className="relative z-10 mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Pick a distance">
        {TEASER_TIMES.map((r) => (
          <button
            key={r.label}
            type="button"
            onClick={() => setLabel(r.label!)}
            aria-pressed={r.label === label}
            className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
              r.label === label
                ? 'border-[#8DB7F5] bg-[#8DB7F5] text-black'
                : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <p className="mt-3 font-mono text-4xl text-[#8DB7F5] tabular-nums">
        {formatTimeForDisplay(displayTime)}
      </p>

      <Link
        href="/pacing"
        className={stretchedLink}
        onClick={() => trackNavigationClick('pacing', 'home_doorways')}
      >
        Try any distance
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  );
};

const ProjectsDoor = () => (
  <div className={doorCard}>
    <h3 className="font-serif text-2xl text-white">Things I&apos;ve built</h3>

    <ul className="mt-5 space-y-2 text-sm">
      {FEATURED_PROJECTS.map((p) => (
        <li key={p.id} className="relative z-10">
          <Link
            href={`/projects#${p.id}`}
            className="group/item inline-flex items-center gap-1 text-white hover:text-[#8DB7F5] transition-colors"
            onClick={() => trackNavigationClick(`projects:${p.id}`, 'home_doorways')}
          >
            {p.title} <span className="text-zinc-500 group-hover/item:text-zinc-400">· {p.blurb}</span>
          </Link>
        </li>
      ))}
      <li className="text-zinc-500">and more</li>
    </ul>

    <Link
      href="/projects"
      className={stretchedLink}
      onClick={() => trackNavigationClick('projects', 'home_doorways')}
    >
      See all projects
      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  </div>
);

const HomeDoorways = () => (
  <section id="explore" className="bg-black pb-12 pt-4">
    <div className="container mx-auto max-w-5xl space-y-4 px-4">
      <SpotifySection />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <PacingDoor />
        <ProjectsDoor />
      </div>
      <ReviewStrip />
    </div>
  </section>
);

export default HomeDoorways;
