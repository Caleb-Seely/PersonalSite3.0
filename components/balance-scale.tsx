"use client";
import React, { useEffect, useRef, useState } from 'react';
import type { Verdict } from '@/data/cameraclick-reviews';

const FAME = '#10B981';
const SHAME = '#F87171';
const MAX_TILT = 18; // degrees

/** Positive = the fame (left) pan sinks. Exaggerated so small leads are still visible. */
function tiltFor(fame: number, shame: number): number {
  const total = fame + shame;
  if (!total) return 0;
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, ((fame - shame) / total) * 90));
}

interface BalanceScaleProps {
  fame: number;
  shame: number;
  fence: number;
  active: Verdict | null;
  onPick: (verdict: Verdict) => void;
}

export default function BalanceScale({ fame, shame, fence, active, onPick }: BalanceScaleProps) {
  // Start shame-heavy so the beam swings and settles when the page loads.
  const [angle, setAngle] = useState(-MAX_TILT);
  const angleRef = useRef(-MAX_TILT);

  useEffect(() => {
    const target = tiltFor(fame, shame);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      angleRef.current = target;
      setAngle(target);
      return;
    }
    // Damped spring: a few wobbles, settles in about two seconds.
    let velocity = 0;
    let last = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const a = angleRef.current;
      velocity += (-40 * (a - target) - 4.5 * velocity) * dt;
      angleRef.current = a + velocity * dt;
      if (Math.abs(angleRef.current - target) < 0.02 && Math.abs(velocity) < 0.02) {
        angleRef.current = target;
        setAngle(target);
        return;
      }
      setAngle(angleRef.current);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [fame, shame]);

  const pivot = { x: 180, y: 52 };
  const half = 128;
  const rad = (angle * Math.PI) / 180;
  const left = { x: pivot.x - half * Math.cos(rad), y: pivot.y + half * Math.sin(rad) };
  const right = { x: pivot.x + half * Math.cos(rad), y: pivot.y - half * Math.sin(rad) };

  const pan = (end: { x: number; y: number }, verdict: Verdict, count: number) => {
    const color = verdict === 'fame' ? FAME : SHAME;
    const label = verdict === 'fame' ? 'Fame' : 'Shame';
    const isActive = active === verdict;
    const dim = active !== null && !isActive;
    const rim = end.y + 66;
    return (
      <g
        role="button"
        tabIndex={0}
        aria-pressed={isActive}
        aria-label={`${label}: ${count} ratings of ${verdict === 'fame' ? '4–5' : '1–2'} stars. Show only ${label.toLowerCase()} reviews.`}
        onClick={() => onPick(verdict)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPick(verdict);
          }
        }}
        className="cursor-pointer outline-none group"
        style={{ opacity: dim ? 0.45 : 1, transition: 'opacity 200ms' }}
      >
        {/* Invisible hit area: SVG groups only catch clicks on painted shapes */}
        <rect x={end.x - 52} y={end.y - 6} width="104" height={rim + 62 - end.y} fill="transparent" />
        <line x1={end.x} y1={end.y} x2={end.x - 38} y2={rim} stroke="#52525b" strokeWidth="1.5" />
        <line x1={end.x} y1={end.y} x2={end.x + 38} y2={rim} stroke="#52525b" strokeWidth="1.5" />
        <path
          d={`M ${end.x - 46} ${rim} Q ${end.x} ${rim + 56} ${end.x + 46} ${rim} Z`}
          fill={color}
          fillOpacity={isActive ? 0.35 : 0.18}
          stroke={color}
          strokeWidth={isActive ? 3 : 2}
          className="transition-[fill-opacity] duration-200 group-hover:[fill-opacity:0.35] group-focus-visible:[stroke-width:4]"
        />
        <text x={end.x} y={rim + 22} textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700">
          {count}
        </text>
        <text
          x={end.x}
          y={rim + 58}
          textAnchor="middle"
          fill={color}
          fontSize="12"
          fontWeight="600"
          letterSpacing="2"
        >
          {label.toUpperCase()}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 360 250" className="w-full max-w-md mx-auto select-none" role="group" aria-label="Fame versus shame">
      {/* Post and base */}
      <line x1={pivot.x} y1={pivot.y} x2={pivot.x} y2={212} stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
      <path d="M 150 224 L 210 224 L 198 210 L 162 210 Z" fill="#a1a1aa" />
      {/* Beam */}
      <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke="#d4d4d8" strokeWidth="5" strokeLinecap="round" />
      <circle cx={pivot.x} cy={pivot.y} r="7" fill="#d4d4d8" stroke="#000" strokeWidth="2" />
      {pan(left, 'fame', fame)}
      {pan(right, 'shame', shame)}
      <text x={pivot.x} y={244} textAnchor="middle" fill="#71717a" fontSize="11">
        {fence} on the fence (3★)
      </text>
    </svg>
  );
}
