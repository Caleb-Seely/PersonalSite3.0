"use client";
import React, { useEffect, useState } from 'react';
import { Music } from 'lucide-react';
import Image from "next/image";
import { trackSpotifyInteraction } from './google-analytics';
import type { NowPlaying } from '@/lib/spotify/client';

const POLL_MS = 30_000;

function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

const BAR_COUNT = 4;
const randomLevel = () => 0.2 + Math.random() * 0.8;

// Each tick moves a random subset of bars to a new random height, and the next tick comes
// after a random delay, so the pattern never repeats. Bars ease between heights with CSS.
const EqualizerBars = () => {
  const [levels, setLevels] = useState<number[]>(() => Array.from({ length: BAR_COUNT }, randomLevel));

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setLevels((prev) => prev.map((level) => (Math.random() < 0.6 ? randomLevel() : level)));
      timer = setTimeout(tick, 110 + Math.random() * 160);
    };
    timer = setTimeout(tick, 120);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
      {levels.map((level, i) => (
        <span
          key={i}
          className="eq-bar w-[3px] h-full bg-[#10B981] rounded-sm origin-bottom transition-transform duration-150 ease-out"
          style={{ transform: `scaleY(${level})` }}
        />
      ))}
    </span>
  );
};

const SpotifySection = () => {
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch('/api/spotify/now-playing', { cache: 'no-store' });
        const data: NowPlaying = await res.json();
        if (!cancelled) setNowPlaying(data);
      } catch {
        if (!cancelled) setNowPlaying({ status: 'offline' });
      }
    };

    load();
    const interval = setInterval(load, POLL_MS);
    document.addEventListener('visibilitychange', load);
    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', load);
    };
  }, []);

  const track = nowPlaying && nowPlaying.status !== 'offline' ? nowPlaying : null;

  return (
    <section id="spotify" className="bg-gray-900 py-12 text-white">
      <div className="container mx-auto px-2 max-w-3xl">
        <div className="bg-gray-800 rounded-lg p-6 md:p-8 shadow-lg border border-gray-700">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-5 flex items-center gap-2">
            {nowPlaying?.status === 'playing' ? (
              <>
                <EqualizerBars />
                <span className="text-[#10B981]">Now playing</span>
              </>
            ) : nowPlaying?.status === 'recent' ? (
              <>
                <Music className="text-[#10B981]" size={16} />
                Last played · {timeAgo(nowPlaying.playedAt)}
              </>
            ) : (
              <>
                <Music className="text-[#10B981]" size={16} />
                Spotify
              </>
            )}
          </h3>

          {nowPlaying === null ? (
            <div className="flex items-center gap-6 animate-pulse">
              <div className="w-24 h-24 bg-gray-700 rounded-md" />
              <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-700 rounded w-1/2" />
              </div>
            </div>
          ) : track ? (
            <a
              href={track.songUrl ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-6"
              onClick={() => trackSpotifyInteraction('currently_playing_view', `${track.songName} - ${track.artist}`)}
            >
              {track.albumArt ? (
                <Image
                  src={track.albumArt}
                  alt={`Album art for ${track.songName}`}
                  width={96}
                  height={96}
                  className="rounded-md shadow-md flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-24 h-24 rounded-md bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <Music className="text-gray-500" size={32} />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-medium text-white text-lg truncate group-hover:text-[#10B981] transition-colors">
                  {track.songName}
                </p>
                <p className="text-gray-400 text-base mt-1 truncate">{track.artist}</p>
              </div>
            </a>
          ) : (
            <div className="flex items-center gap-6">
              <Image
                src="/my-favicon/icon-emerald-30.webp"
                alt=""
                width={96}
                height={96}
                className="rounded-md flex-shrink-0"
              />
              <div className="min-w-0">
                <p className="font-medium text-white text-lg">Nothing playing right now.</p>
                <p className="text-gray-400 text-base mt-1">Probably out on a run.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SpotifySection;
