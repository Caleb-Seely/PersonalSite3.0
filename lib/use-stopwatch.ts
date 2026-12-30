import { useCallback, useEffect, useRef, useState } from 'react';

// The rolling-number "stopwatch" used on the Pacing page and the home page's Pacing card.
// Times are "hh:mm:ss.ss" strings throughout.

export const timeToSeconds = (timeStr: string): number => {
  const [hours, minutes, seconds] = timeStr.split(':');
  return parseFloat(hours) * 3600 + parseFloat(minutes) * 60 + parseFloat(seconds);
};

export const secondsToTimeString = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`;
};

export const formatTimeForDisplay = (timeStr: string): string => {
  if (!timeStr) return '';
  const [hours, minutes, seconds] = timeStr.split(':');
  if (hours === "00") {
    if (minutes === "00") {
      return parseFloat(seconds).toFixed(2);
    }
    return `${parseInt(minutes)}:${parseFloat(seconds).toFixed(2).padStart(5, '0')}`;
  }
  return timeStr;
};

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

/** Returns the time currently shown and a function that rolls it to a new time. */
export function useStopwatch(initial = '00:00:00.00', duration = 1500) {
  const [displayTime, setDisplayTime] = useState(initial);
  const current = useRef(initial);
  const frame = useRef<number | null>(null);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  const animateToTime = useCallback((targetTime: string) => {
    // A new target replaces a roll that's still running, starting from wherever it got to.
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    const startSeconds = timeToSeconds(current.current || '00:00:00.00');
    const endSeconds = timeToSeconds(targetTime);
    const startTimestamp = Date.now();

    const step = () => {
      const linearProgress = Math.min((Date.now() - startTimestamp) / duration, 1);
      const next = linearProgress < 1
        ? secondsToTimeString(startSeconds + (endSeconds - startSeconds) * easeOutCubic(linearProgress))
        : targetTime;
      current.current = next;
      setDisplayTime(next);
      frame.current = linearProgress < 1 ? requestAnimationFrame(step) : null;
    };

    frame.current = requestAnimationFrame(step);
  }, [duration]);

  return { displayTime, animateToTime };
}
