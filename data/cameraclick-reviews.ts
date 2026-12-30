// CameraClick reviews page (/cameraclick): hand-picked reviews from every source, in one shape.
//
// Adding a review:
//   1. `npm run reviews:candidates` lists new Google Play + Connect IQ reviews not on the wall yet.
//   2. Copy the interesting ones in below. Emails and in-app feedback form answers get pasted
//      in by hand with source: 'email' or 'feedback'.
//   3. Never use a real name. `who` is a generic label ("Pixel 8 user"), and strip names
//      from replies ("Hi Sam," → "Hi,").

export type ReviewSource = 'google-play' | 'connect-iq' | 'email' | 'feedback';
export type Verdict = 'fame' | 'shame';

export interface WallReview {
  /** Source-specific id, so the candidates script can tell what's already on the wall. */
  id: string;
  source: ReviewSource;
  verdict: Verdict;
  /** Emails have no rating. */
  stars?: 1 | 2 | 3 | 4 | 5;
  /** YYYY-MM-DD. Optional for emails and feedback form answers. */
  date?: string;
  /** Generic label, never a name. */
  who: string;
  /** Original wording, typos and all. */
  text: string;
  /** Language name, set only when the review isn't in English. */
  language?: string;
  translation?: string;
  /** My actual reply, with names removed. */
  reply?: string;
  replyTranslation?: string;
  /** My one-liner for the wall. */
  note?: string;
  /** A short excerpt, word for word ("…" marks a cut), for the rotating quote strip on the home page. */
  pullQuote?: string;
}

export const SOURCE_LABELS: Record<ReviewSource, string> = {
  'google-play': 'Google Play',
  'connect-iq': 'Connect IQ',
  email: 'Email',
  feedback: 'Feedback form',
};

export const STORE_LINKS = {
  googlePlay: 'https://play.google.com/store/apps/details?id=com.garmin.android.apps.camera.click.comm',
  connectIq: 'https://apps.garmin.com/apps/789012f0-dcb2-46c2-b5b8-ef00a75968fa',
};

/**
 * Every rating in each store, not just the ones featured below. Drives the balance scale.
 * fame = 4–5★, shame = 1–2★, fence = 3★. Refresh with `npm run reviews:candidates`.
 */
export const RATING_TOTALS: { asOf: string } & Record<'google-play' | 'connect-iq', { fame: number; shame: number; fence: number }> = {
  asOf: '2026-11-30',
  'google-play': { fame: 26, shame: 21, fence: 6 },
  'connect-iq': { fame: 40, shame: 42, fence: 4 },
};

export const WALL_REVIEWS: WallReview[] = [
  // ───────────── Fame ─────────────
  {
    id: 'gp-1785112424490',
    source: 'google-play',
    verdict: 'fame',
    stars: 5,
    date: '2026-07-27',
    who: 'Xperia + Instinct 2X user',
    text: "Holy cow, it actually worked with Xperia's Photography Pro and Instinct 2X!",
    pullQuote: "Holy cow, it actually worked with Xperia's Photography Pro and Instinct 2X!",
  },
  {
    id: 'giq-edde88a4',
    source: 'connect-iq',
    verdict: 'fame',
    stars: 5,
    date: '2026-08-02',
    who: 'Instinct 2X Solar user',
    language: 'Russian',
    text: 'Единственное приложение которое работает на часах instinct 2x solar, спасибо большое за приложение . Я использую его когда нужно сделать фотографию без косания, что бы получить качественное фото без размытия , когда фотографирую с выдержкой в несколько секунд!!!!!',
    translation:
      'The only app that works on my Instinct 2X Solar, thank you so much for it. I use it when I need to take a photo without touching the phone, to get a sharp, blur-free shot when shooting a several-second exposure!!!!!',
  },
  {
    id: 'giq-c30b9e8f',
    source: 'connect-iq',
    verdict: 'fame',
    stars: 5,
    date: '2025-07-28',
    who: 'Connect IQ reviewer',
    text: 'Love this idea! Apps work great and super easy to connect Android app with Garmin app. Tested it out on a trip recently and so fun for group photos or solo/couple shots out in nature and hiking - never have to ask someone to take a photo again!!',
    pullQuote: '…so fun for group photos or solo/couple shots out in nature and hiking - never have to ask someone to take a photo again!!',
    reply: "Thanks for the feedback! I'm glad I could help remotely capture some of life's most memorable moments. -Caleb",
  },
  {
    id: 'giq-f469659b',
    source: 'connect-iq',
    verdict: 'fame',
    stars: 5,
    date: '2025-11-12',
    who: 'Forerunner 965 + Galaxy S25 Ultra user',
    text: 'Finally! A fully functional camera shutter that actually works with native camera. I am using FR965 and Samsung S25U, this apps works flawlessly. Need to install paid companion apps for android. Thanks you dev!',
    pullQuote: 'Finally! A fully functional camera shutter that actually works with native camera.',
    reply: "Thanks so much for the kind words! I'm thrilled to hear it's working flawlessly on your FR965 and S25U. Your feedback really helps other users know what to expect. Enjoy capturing great shots! — Caleb",
  },
  {
    id: 'giq-83185f8d',
    source: 'connect-iq',
    verdict: 'fame',
    stars: 5,
    date: '2025-09-02',
    who: 'Fenix 8 + Pixel 9 user',
    text: "Working perfectly on my Fenix 8 and Pixel 9 XL... Finally an app for taking pictures with the default camera!\n\nFor the ones asking for a count down, just set up the count down on the phone camera and done! That's what I do.",
    pullQuote: 'Working perfectly on my Fenix 8 and Pixel 9 XL... Finally an app for taking pictures with the default camera!',
    reply: "Love to hear it! And great tip — since the app uses your phone's default camera, setting the countdown directly in the camera app is the best way to get that feature. Appreciate you sharing it with others!",
  },
  {
    id: 'gp-1766939479993',
    source: 'google-play',
    verdict: 'fame',
    stars: 5,
    date: '2025-12-28',
    who: 'Poco X5 Pro user',
    language: 'Spanish',
    text: 'De las apps que probé es la única que funciona como debe, se conectan a mí gCam (Poco X5 pro + HyperOS) y saca las fotos con la calidad que debe ser',
    translation:
      "Of all the apps I tried, it's the only one that works the way it should. It connects to my GCam (Poco X5 Pro + HyperOS) and takes photos at the quality they should be.",
  },
  {
    id: 'giq-40b13c92',
    source: 'connect-iq',
    verdict: 'fame',
    stars: 4,
    date: '2026-11-29',
    who: 'Connect IQ reviewer',
    text: 'Works better than any free or paid options. Works around many of the limitations of BLE tech by leveraging accessibility functions. Very intuitive.',
    pullQuote: 'Works better than any free or paid options. … Very intuitive.',
  },
  {
    id: 'gp-1783463121204',
    source: 'google-play',
    verdict: 'fame',
    stars: 4,
    date: '2026-07-07',
    who: 'Galaxy S25 user',
    text: "won't work with Samsung S25 SM-S931B. Update 08/2026: The app is now working on my Samsung S25 (SM-S931B). After clearing the cache and app data again and setting up the app from scratch, it finally worked.",
    reply: 'Thanks for the updated review and the quality troubleshooting tip!',
  },

  // ───────────── Shame ─────────────
  {
    id: 'giq-08ccf5aa',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 1,
    date: '2025-09-16',
    who: 'Connect IQ reviewer',
    text: "It does not work without response. He's a loser",
    reply:
      'Thanks for your feedback. I replied within a couple of hours (a little later than usual since I was asleep). From what I can see, the app does work correctly on your devices — most issues come down to settings not being enabled. If you respond to my email I can help you more precisely. Salām.',
  },
  {
    id: 'giq-4d7ba208',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 1,
    date: '2026-01-20',
    who: 'Connect IQ reviewer',
    language: 'French',
    text: 'Nul a chier ..ne marche pas !',
    translation: 'Total crap.. doesn’t work!',
    reply:
      "Je suis désolé que cela ne fonctionne pas pour vous. L'application est utilisée avec succès par de nombreux utilisateurs, donc un paramètre spécifique peut poser problème. Consultez la documentation d'aide",
    replyTranslation:
      "I'm sorry it isn't working for you. The app is used successfully by a lot of people, so a specific setting may be causing the problem. Check out the help documentation",
  },
  {
    id: 'gp-1776502360992',
    source: 'google-play',
    verdict: 'shame',
    stars: 1,
    date: '2026-04-18',
    who: 'Google Play reviewer',
    text: 'bad',
    // DRAFT note, written by Claude for the mockup. Rewrite or delete.
    note: 'Concise. Devastating.',
  },
  {
    id: 'giq-59568f9c',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 1,
    date: '2026-01-23',
    who: 'Connect IQ reviewer',
    text: 'Rtyyuy',
    // DRAFT note, written by Claude for the mockup. Rewrite or delete.
    note: 'Honestly, fair.',
  },
  {
    id: 'giq-88cb4409',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 1,
    date: '2026-01-09',
    who: 'Connect IQ reviewer',
    text: 'Almost £6 for the actual andtoid app to make this even work and NO TRIAL.. yeah no.. Camera Opus is far cheaper and has far far more control even though you use a dedicated camera app on the phone.',
    reply:
      "Yes — the Android app is paid, and there isn't a trial. That's a deliberate choice, not an oversight. Supporting modern Android devices, accessibility services, camera apps, and ongoing OS updates takes real, ongoing work, and pricing reflects that. … If Camera Opus better fits your needs or budget, that's completely valid — different apps serve different priorities.",
  },
  {
    id: 'gp-1778681337809',
    source: 'google-play',
    verdict: 'shame',
    stars: 1,
    date: '2026-05-13',
    who: 'Galaxy S23 Ultra user',
    text: 'i was very dissapointed i bought and installed the ap and the day of my wedding to make pictures nothing was functionning :-( and i bought the ap just for that day... impossible to action my phone from afar while it was on the stand , was working fine before :-(',
  },
  {
    id: 'giq-ec537d8d',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 2,
    date: '2025-08-02',
    who: 'Connect IQ reviewer',
    text: 'Lots of permissions and setup needed for something that can be easily done with a cheap Bluetooth button. No screen mirror.',
    reply:
      "You're right that a quick setup and a couple of permissions are needed. These are what allow the app to work as a camera remote, offering more convenience than a basic button, all without any extra hardware to buy or carry around. … When it comes to screen mirroring, that's a great point! I designed the app specifically for Garmin watches, and unfortunately, the hardware on most models doesn't support good live previews.",
  },
  {
    id: 'giq-03fc3c39',
    source: 'connect-iq',
    verdict: 'shame',
    stars: 1,
    date: '2026-01-05',
    who: 'Connect IQ reviewer',
    text: 'Free on the Watch, but when you want use that garbage app, you must download an other app which, what a coincidence, is payement. Becarefull, this Garmin app is the same scam than "camera remote widget" & "camera remote watch" !',
    reply:
      "This is not a “scam,” and it's not the same as the apps mentioned here. This app triggers the camera app you already use on your phone rather than forcing you into a separate or limited camera experience — which is a major reason many users choose it. If you're looking for a completely free solution, this likely isn't the right app — and that's okay.",
  },
  // ───────────── Emails & feedback form ─────────────
  {
    id: 'email-fenix7x-multi-button',
    source: 'email',
    verdict: 'fame',
    who: 'Fenix 7X + Pixel 8 Pro user',
    text: `TLDR: Everything working great thanks for this awesome app, feature suggestion see below ✌🏼

Hi Caleb,

first of all, you're an absolute legend for building this app - I can only imagine how much annoying and unexpected stuff you had to go through to get everything working (fellow CS graduate here)! :)
Really well thought out features, like opening the watch app from the phone. Admittedly a bit annoying to set everything up but hey it is what it is. Working great on my Fenix 7X and Google Pixel 8 Pro.

…

All the best from Germany`,
  },
  {
    id: 'feedback-setup-guide',
    source: 'feedback',
    verdict: 'fame',
    who: 'CameraClick user',
    text: "It's working. Nice help & setup guide.",
  },
  {
    id: 'feedback-one-second-delay',
    source: 'feedback',
    verdict: 'shame',
    who: 'CameraClick user',
    text: `Photos delayed by 1 second. There is no delay required.

Can I contact you with follow-up questions? "Of course, I would like this fixed 🤞"`,
  },
  {
    id: 'email-fenix8-refund',
    source: 'email',
    verdict: 'shame',
    who: 'Fenix 8 user',
    text: 'Terrible app. I want something that lets me see on Garmin Fenix 8 watch what rhe camera on phone is seeing. An app just to trigger photos is less than useful. I can just say "cheese" for same effect. Please refund $$.',
  },
];
