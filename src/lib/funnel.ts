import { CONFIG } from "../config.js";

export const ASSET_BASE = "/time-to-thrive-assets";
export const VIDEO_BASE = `${ASSET_BASE}/01-quiz-videos`;
export const AUDIO_BASE = `${ASSET_BASE}/02-audio`;
export const IMAGE_BASE = `${ASSET_BASE}/03-imagens`;
export const VSL_PATH = `${ASSET_BASE}/04-vsl/01_vsl_offer_720p.mp4`;

export const LOOP_VIDEO_PATH = `${VIDEO_BASE}/00_loop.mp4`;
export const BGM_AUDIO_PATH = `${AUDIO_BASE}/01_bgm.mp3`;
export const LOGO_IMAGE_PATH = `${IMAGE_BASE}/01_logo.png`;
export const OFFER_BG_IMAGE_PATH = `${IMAGE_BASE}/13_background.jpg`;

export type ClipKey =
  | "v1"
  | "v2"
  | "v3"
  | "v4"
  | "sky"
  | "yes"
  | "no"
  | "v5"
  | "v6"
  | "v7"
  | "v8";

export const CLIP_FILES: Record<ClipKey, string> = {
  v1: `${VIDEO_BASE}/01_v1.mp4`,
  v2: `${VIDEO_BASE}/02_v2.mp4`,
  v3: `${VIDEO_BASE}/03_v3.mp4`,
  v4: `${VIDEO_BASE}/04_v4.mp4`,
  sky: `${VIDEO_BASE}/05_sky.mp4`,
  yes: `${VIDEO_BASE}/06a_yes.mp4`,
  no: `${VIDEO_BASE}/06b_no.mp4`,
  v5: `${VIDEO_BASE}/07_v5.mp4`,
  v6: `${VIDEO_BASE}/08_v6.mp4`,
  v7: `${VIDEO_BASE}/09_v7.mp4`,
  v8: `${VIDEO_BASE}/10_v8.mp4`,
};

export const STAGE_CLIPS: {
  entrance: ClipKey;
  affirm: ClipKey;
  loading: ClipKey;
  byQuestion: Partial<Record<number, ClipKey>>;
} = {
  entrance: "v1",
  affirm: "v2",
  loading: "v8",
  byQuestion: {
    0: "v3",
    1: "v4",
    6: "v5",
    9: "v6",
    15: "v7",
  },
};

export const NEXT_CLIP: Partial<Record<ClipKey, ClipKey>> = {
  v1: "v2",
  v2: "v3",
  v3: "v4",
  v4: "sky",
  sky: "yes",
  yes: "v5",
  no: "v5",
  v5: "v6",
  v6: "v7",
  v7: "v8",
};

export const SACRED_AFTER_INDEX = 3;
export const BLESSING_BONUS = 7777;

export interface QuizQuestion {
  type: "number" | "choice";
  text: string;
  placeholder?: string;
  options?: readonly string[];
}

export const QUESTIONS: readonly QuizQuestion[] = [
  // BLOCK 1 — Financial Awakening
  {
    type: "number",
    text: "[NAME], if you looked at your bank account today, how much would you have available?",
    placeholder: "Enter numbers only (e.g. 1500)",
  },
  {
    type: "choice",
    text: "[NAME], do you feel like you're living the life God dreamed for you?",
    options: [
      "Yes, but I know I can live more",
      "No, I feel I'm far from it",
      "Sometimes I wonder about this...",
    ],
  },
  {
    type: "choice",
    text: "How often do you feel an emptiness in your chest... as if something is missing?",
    options: ["Every day", "A few times a week", "Rarely"],
  },
  {
    type: "choice",
    text: "Do you feel stuck in the same negative cycles for years?",
    options: ["Yes, it feels like a loop", "Sometimes I feel this", "I'm not sure"],
  },
  {
    type: "choice",
    text: "If the life you live today was the direct result of your own choices... would you be satisfied?",
    options: ["No, I want to change", "More or less", "Yes, but I want more"],
  },
  {
    type: "choice",
    text: "How many times have you asked God for a sign to change your life?",
    options: [
      "Many times",
      "A few times",
      "I don't usually ask for signs",
      "This is my first time",
    ],
  },
  // BLOCK 2 — Faith & Commitment
  {
    type: "choice",
    text: "[NAME], if today were your final faith test… what would you do right now?",
    options: [
      "I would take action like someone who believes in miracles",
      "I'd take a small, scared step... but still take a step",
      "I'd stay frozen... one more time... just like the other times I gave up",
    ],
  },
  {
    type: "choice",
    text: "Do you believe God can transform your life with just one single decision from you?",
    options: ["Yes, absolutely", "I have doubts", "I don't know"],
  },
  {
    type: "choice",
    text: "Are you willing to make TODAY your day of faith and responsibility for your new life?",
    options: ["Yes, I'm ready", "I need a clearer sign", "No"],
  },
  // BLOCK 3 — Vision & Desire
  {
    type: "choice",
    text: "If God gave you the chance to win your dream home… what would it look like?",
    options: [
      "Large, with several rooms",
      "A modern apartment",
      "A simple house, but full of peace",
      "I don't think much about it",
    ],
  },
  {
    type: "choice",
    text: "What car do you imagine parked in front of your ideal home?",
    options: [
      "A luxury SUV",
      "A comfortable sedan",
      "A simple but reliable car",
      "I don't care about cars",
    ],
  },
  {
    type: "choice",
    text: "What is your family life like today?",
    options: [
      "I feel there's a lack of unity",
      "I miss someone special",
      "I have a good family, but we can be happier",
      "I don't think much about it",
    ],
  },
  {
    type: "choice",
    text: "If you could wake up tomorrow with perfect health… what would be different?",
    options: [
      "More energy to chase my dreams",
      "Being able to play sports without pain",
      "Feeling good about my body",
      "My health is good, but I want more vitality",
    ],
  },
  {
    type: "choice",
    text: "If you received a large sum of money today… what would you do first?",
    options: [
      "Pay off my debts",
      "Buy a house",
      "Fulfill my family's dream",
      "Invest in my future",
    ],
  },
  {
    type: "choice",
    text: "Imagine that 30 days from now, your life is 100% transformed. Which of these images represents your future?",
    options: [
      "Luxury home and financial freedom",
      "Perfect health and vitality",
      "Happy family and love",
      "Travel and new experiences",
    ],
  },
  // BLOCK 4 — Breaking Blocks
  {
    type: "choice",
    text: "Do you feel there's something spiritual or emotional blocking you?",
    options: ["Yes, a weight I can't explain", "Sometimes I feel this", "No"],
  },
  {
    type: "choice",
    text: "Which of these statements best describes you?",
    options: [
      "I feel cursed, nothing ever works out for me",
      "My life has never been easy",
      "I don't feel worthy",
      "I lack energy and motivation",
    ],
  },
  {
    type: "choice",
    text: "Do you accept to be part of a group of people who decided to create their dream life through the power of faith?",
    options: ["Yes, I accept", "I'm not sure", "I need to think about it"],
  },
  {
    type: "choice",
    text: "If you could change just one thing right now... what would it be?",
    options: [
      "My financial situation",
      "My relationships",
      "My health",
      "My purpose in life",
    ],
  },
  {
    type: "choice",
    text: "If God gave you the chance to start over today… would you accept?",
    options: ["Yes, without hesitation", "Yes, but with some fear", "I'm not ready"],
  },
];

export function tagForQuestion(index: number): string {
  if (index <= 5) return "Financial Awakening";
  if (index <= 8) return "Faith & Commitment";
  if (index <= 14) return "Vision & Desire";
  return "Breaking Blocks";
}

export type AchievementKey =
  | "mult"
  | "future"
  | "faith"
  | "home"
  | "car"
  | "family"
  | "health"
  | "abundance"
  | "boost"
  | "blocks"
  | "blessing";

export interface Achievement {
  key: AchievementKey;
  name: string;
  img: string;
  sub: string;
  btn: string;
}

export const ACHIEVEMENTS: Record<AchievementKey, Achievement> = {
  mult: {
    key: "mult",
    name: "100x Multiplication",
    img: `${IMAGE_BASE}/03_100X-god.jpg`,
    sub: "",
    btn: "⚡ YES! I receive 100x more!",
  },
  future: {
    key: "future",
    name: "I Choose My Future",
    img: `${IMAGE_BASE}/04_I-choose-my-future.jpg`,
    sub: "The power to change your life is in your hands!",
    btn: "⚡ Continue Evolution",
  },
  faith: {
    key: "faith",
    name: "Faith Decision",
    img: `${IMAGE_BASE}/05_Faith.jpg`,
    sub: "🙏 Your Faith Will Move Mountains",
    btn: "⚡ Continue Evolution",
  },
  home: {
    key: "home",
    name: "Dream Home",
    img: `${IMAGE_BASE}/06_dream-house.jpg`,
    sub: "🏠 Your Dream Home Is on Its Way",
    btn: "⚡ Continue Evolution",
  },
  car: {
    key: "car",
    name: "Dream Car",
    img: `${IMAGE_BASE}/07_Dream-car.jpg`,
    sub: "🚗 Your Dream Car Is Reserved",
    btn: "⚡ Continue Evolution",
  },
  family: {
    key: "family",
    name: "Happy Family",
    img: `${IMAGE_BASE}/08_family.jpg`,
    sub: "👨‍👩‍👧‍👦 The Happy Family You Deserve",
    btn: "⚡ Continue Evolution",
  },
  health: {
    key: "health",
    name: "Perfect Health",
    img: `${IMAGE_BASE}/09_health.jpg`,
    sub: "❤️ Your Perfect Health Is Activated",
    btn: "⚡ Continue Evolution",
  },
  abundance: {
    key: "abundance",
    name: "Abundance",
    img: `${IMAGE_BASE}/10_abundance.jpg`,
    sub: "💸 Imagine… $277,000 being deposited into your account right now!",
    btn: "⚡ YES! I believe, I receive!",
  },
  boost: {
    key: "boost",
    name: "100x Boost",
    img: `${IMAGE_BASE}/11_100x-boost.jpg`,
    sub: "⚡ Your Manifestation Power Just Multiplied by 100x",
    btn: "⚡ Continue Evolution",
  },
  blocks: {
    key: "blocks",
    name: "Blocks Broken",
    img: `${IMAGE_BASE}/12_blocks-broken.jpg`,
    sub: "🔓 All Mental Blocks Have Been Removed",
    btn: "⚡ Continue Evolution",
  },
  blessing: {
    key: "blessing",
    name: "Heavenly Blessing",
    img: `${IMAGE_BASE}/02_blessing.jpg`,
    sub: "",
    btn: "🤍 I receive this blessing!",
  },
};

export const UNLOCK_AFTER: Partial<Record<number, AchievementKey>> = {
  0: "mult",
  4: "future",
  7: "faith",
  9: "home",
  10: "car",
  11: "family",
  12: "health",
  13: "abundance",
  14: "boost",
  15: "blocks",
};

export const FINAL_ORDER: readonly AchievementKey[] = [
  "future",
  "faith",
  "home",
  "car",
  "family",
  "health",
  "abundance",
  "boost",
  "blocks",
  "mult",
];

export interface SeedPlan {
  amount: "27" | "47" | "77" | "100";
  img: string;
  alt: string;
  url: string;
}

export function getSeedPlans(): readonly SeedPlan[] {
  return [
    {
      amount: "27",
      img: `${IMAGE_BASE}/14_sedd-of-fath-27.jpg`,
      alt: "Seed of Faith $27",
      url: CONFIG.plan27Url,
    },
    {
      amount: "47",
      img: `${IMAGE_BASE}/15_seed-of-faith47.jpg`,
      alt: "Seed of Faith $47",
      url: CONFIG.plan47Url,
    },
    {
      amount: "77",
      img: `${IMAGE_BASE}/16_seed-of-fath-77.jpg`,
      alt: "Seed of Faith $77",
      url: CONFIG.plan77Url,
    },
    {
      amount: "100",
      img: `${IMAGE_BASE}/17_seed-of-faith-100.jpg`,
      alt: "Seed of Faith $100",
      url: CONFIG.plan100Url,
    },
  ];
}

export interface WinnerItem {
  img: string;
  name: string;
}

export const WINNERS: readonly WinnerItem[] = [
  { img: `${IMAGE_BASE}/18_winner-brian.webp`, name: "Brian Sides" },
  { img: `${IMAGE_BASE}/19_winner-christine.jpg`, name: "Christine & Nick Jane" },
  { img: `${IMAGE_BASE}/20_winner-deivison.jpg`, name: "Deivison Alves Martins" },
  { img: `${IMAGE_BASE}/21_winner-robert.jpg`, name: "Robert Benaglio" },
  { img: `${IMAGE_BASE}/22_winner-roberta.jpg`, name: "Roberta Trumbo" },
  { img: `${IMAGE_BASE}/23_winner-terry-kay.jpg`, name: "Terry Kennedy & Kay Yoxall" },
  { img: `${IMAGE_BASE}/24_winner-terry.jpg`, name: "Terry Peace" },
  { img: `${IMAGE_BASE}/25_winner-jamie.webp`, name: "Jamie Kay, England" },
];

export const LOADING_STAGES: readonly { pct: number; text: string }[] = [
  { pct: 0, text: "Starting transformation..." },
  { pct: 22, text: "Reading the desires of your heart..." },
  { pct: 45, text: "Aligning your energy with the divine..." },
  { pct: 68, text: "Breaking spiritual blocks..." },
  { pct: 85, text: "Writing your Sacred Script, word by word..." },
  { pct: 97, text: "Finalizing your manifestation..." },
];

export function formatCurrency(amount: number): string {
  return (
    "$" +
    Number(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function todayString(): string {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function personalize(text: string, name: string): string {
  return text.replaceAll("[NAME]", name.trim() || "friend");
}

/* ---------- State hand-off (quiz -> /offer) ---------- */
const OFFER_STORAGE_KEY = "ttt_offer_state";

export interface FunnelOfferState {
  fromQuiz: boolean;
  name: string;
  balance?: number;
  unlocked: AchievementKey[];
}

export function saveFunnelState(state: FunnelOfferState): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(state);
    window.sessionStorage.setItem(OFFER_STORAGE_KEY, raw);
    window.localStorage.setItem(OFFER_STORAGE_KEY, raw);
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function loadFunnelState(): FunnelOfferState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      window.sessionStorage.getItem(OFFER_STORAGE_KEY) ||
      window.localStorage.getItem(OFFER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FunnelOfferState>;
    const validKeys = new Set<string>(Object.keys(ACHIEVEMENTS));
    const unlocked = Array.isArray(parsed.unlocked)
      ? parsed.unlocked.filter((k): k is AchievementKey => typeof k === "string" && validKeys.has(k))
      : [];
    const result: FunnelOfferState = {
      fromQuiz: Boolean(parsed.fromQuiz),
      name: typeof parsed.name === "string" ? parsed.name : "",
      unlocked,
    };
    if (typeof parsed.balance === "number" && Number.isFinite(parsed.balance)) {
      result.balance = parsed.balance;
    }
    return result;
  } catch {
    return null;
  }
}

/* ---------- Clean UTM / query-string preservation ---------- */
const TRACKING_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "ttclid",
  "xcod",
  "sck",
] as const;

const TRACKING_STORE_KEY = "ttt_tracking_params";

function readSavedTracking(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(TRACKING_STORE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v.trim()) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function captureTrackingParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const saved = readSavedTracking();
  let dirty = false;
  try {
    const q = new URLSearchParams(window.location.search);
    for (const key of TRACKING_KEYS) {
      const value = q.get(key);
      if (value && saved[key] !== value) {
        saved[key] = value;
        dirty = true;
      }
    }
    // Also preserve any extra non-empty query params present on landing
    q.forEach((value, key) => {
      if (value && !(key in saved)) {
        saved[key] = value;
        dirty = true;
      }
    });
    if (dirty) {
      window.localStorage.setItem(TRACKING_STORE_KEY, JSON.stringify(saved));
    }
  } catch {
    // ignore URL / storage errors
  }
  return saved;
}

export function buildOfferPath(currentSearch: string): string {
  const saved = captureTrackingParams();
  const params = new URLSearchParams(currentSearch);
  for (const [key, value] of Object.entries(saved)) {
    if (value && !params.has(key)) {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `/offer?${qs}` : "/offer";
}

export function appendTrackingParams(targetUrl: string): string {
  if (!targetUrl) return "#";
  if (typeof window === "undefined") return targetUrl;
  const saved = captureTrackingParams();
  const urlParams = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(saved)) {
    if (value && !urlParams.has(key)) {
      urlParams.set(key, value);
    }
  }
  const hashIndex = targetUrl.indexOf("#");
  const hash = hashIndex >= 0 ? targetUrl.slice(hashIndex) : "";
  const baseWithoutHash = hashIndex >= 0 ? targetUrl.slice(0, hashIndex) : targetUrl;
  const qIndex = baseWithoutHash.indexOf("?");
  const base = qIndex >= 0 ? baseWithoutHash.slice(0, qIndex) : baseWithoutHash;
  const existing = new URLSearchParams(qIndex >= 0 ? baseWithoutHash.slice(qIndex + 1) : "");

  urlParams.forEach((value, key) => {
    if (value && !existing.has(key)) {
      existing.set(key, value);
    }
  });

  const merged = existing.toString();
  return `${base}${merged ? `?${merged}` : ""}${hash}`;
}

/* ---------- Optional user-configured pixels (disabled when empty) ---------- */
declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
    pixelId?: string;
  }
}

let pixelsInitialized = false;

export function initOptionalPixels(): void {
  if (typeof window === "undefined" || pixelsInitialized) return;
  pixelsInitialized = true;

  const metaId = CONFIG.metaPixelId.trim();
  if (metaId && !document.getElementById("ttt-meta-pixel")) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue?.push(args);
      }
    } as NonNullable<Window["fbq"]>;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement("script");
    script.id = "ttt-meta-pixel";
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);

    window.fbq("init", metaId);
    window.fbq("track", "PageView");
  }

  const utmifyId = CONFIG.utmifyPixelId.trim();
  if (utmifyId && !document.getElementById("ttt-utmify-pixel")) {
    window.pixelId = utmifyId;
    const script = document.createElement("script");
    script.id = "ttt-utmify-pixel";
    script.async = true;
    script.defer = true;
    script.src = "https://cdn.utmify.com.br/scripts/pixel/pixel.js";
    document.head.appendChild(script);
  }
}
