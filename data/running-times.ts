// Caleb's PRs, shared by the Pacing page and the home page's Pacing card.
export interface RunningTime {
  distance: string;
  meters: number;
  time: string; // hh:mm:ss.ss
  showButton: boolean;
  label?: string;
}

export const RUNNING_TIMES: RunningTime[] = [
  { distance: '100m', meters: 100, time: "00:00:12.91", showButton: true, label: '100m' },
  { distance: '200m', meters: 200, time: "00:00:25.06", showButton: false },
  { distance: '400m', meters: 400, time: "00:00:52.51", showButton: true, label: '400m' },
  { distance: '800m', meters: 800, time: "00:01:52.62", showButton: true, label: '800m' },
  { distance: '1500m', meters: 1500, time: "00:03:51.58", showButton: true, label: '1500m' },
  { distance: '3000m', meters: 3000, time: "00:08:47.91", showButton: true, label: '3k' },
  { distance: '5000m', meters: 5000, time: "00:15:47.00", showButton: true, label: '5K' },
  { distance: '8000m', meters: 8000, time: "00:24:39.00", showButton: true, label: '8k' },
  { distance: '10000m', meters: 10000, time: "00:32:40.60", showButton: true, label: '10K' },
  { distance: 'a half marathon', meters: 21097.5, time: "01:14:47.00", showButton: true, label: 'Half' },
  { distance: 'a marathon', meters: 42195, time: "02:37:41.00", showButton: true, label: 'Full' },
];
