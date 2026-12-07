import type { ReactNode } from 'react';
import { Gamepad2, Joystick, ScanFace, Sparkles } from 'lucide-react';
import rawDatabase from '../../../lenses.json';

export type LensCategory =
  | 'filter-lenses'
  | 'ar-track-lenses'
  | 'ar-game-lenses'
  | 'game-lenses';

export type LensStatus = 'draft' | 'testing' | 'published';

export type SortOrder = 'latest' | 'oldest' | 'az';

export interface RichLensRecord {
  id: string;
  slug: string;
  name: string;
  title: string;
  category: LensCategory;
  shortDescription: string;
  description: string;
  fullDescription: string;
  howToUse: string;
  /** YouTube Shorts or YouTube video URL (auto-converted to embed URL). */
  videoLink: string | null;
  /** Snap Hosted WebAR Lens URL (e.g. https://lens.snap.com/experience/...) */
  hostedLensLink: string | null;
  snapchatUrl: string | null;
  snapcodeImage: string | null;
  coverImage: string | null;
  previewVideo: string | null;
  /** Display publish date (YYYY-MM-DD) */
  date: string;
  /** Day of week (e.g. "Monday") */
  day: string;
  createdAt: string;
  updatedAt: string;
  status: LensStatus;
  featuredInHero: boolean;
  featuredOnHome: boolean;
  isPlayableWebGame: boolean;
  playableEmbedPath: string | null;
  tags: string[];
}

export type LensItem = RichLensRecord;

export interface CategoryMeta {
  id: LensCategory;
  label: string;
  shortLabel: string;
  href: string;
  eyebrow: string;
  headline: string;
  description: string;
  gradient: string;
}

export const CATEGORY_ORDER: LensCategory[] = [
  'filter-lenses',
  'ar-track-lenses',
  'ar-game-lenses',
  'game-lenses',
];

export const CATEGORY_META: Record<LensCategory, CategoryMeta> = {
  'filter-lenses': {
    id: 'filter-lenses',
    label: 'Filter Lenses',
    shortLabel: 'Filter Lenses',
    href: '/filter-lenses',
    eyebrow: '01 / Camera Aesthetics',
    headline: 'Color LUTs, Film Grains & Mood Filters',
    description:
      'Custom analog color pipelines, subtle halation shaders, and stylized portrait filters engineered for real-time mobile performance.',
    gradient: 'from-amber-400/20 via-orange-500/10 to-transparent',
  },
  'ar-track-lenses': {
    id: 'ar-track-lenses',
    label: 'AR Track Lenses',
    shortLabel: 'AR Track',
    href: '/ar-track-lenses',
    eyebrow: '02 / Spatial & Face Tracking',
    headline: '3D Face Meshes, Hand & Gyro AR',
    description:
      'Precision spatial tracking Lenses combining custom 3D wearables, facial landmarks, hand gestures, and world-space shaders.',
    gradient: 'from-cyan-400/20 via-sky-500/10 to-transparent',
  },
  'ar-game-lenses': {
    id: 'ar-game-lenses',
    label: 'AR Game Lenses',
    shortLabel: 'AR Games',
    href: '/ar-game-lenses',
    eyebrow: '03 / Camera Arcade',
    headline: 'Blink, Head-Tilt & Voice-Driven AR Games',
    description:
      'High-replay camera mini-games powered by blink triggers, head pose controls, and competitive Snapchat score challenges.',
    gradient: 'from-fuchsia-400/20 via-purple-500/10 to-transparent',
  },
  'game-lenses': {
    id: 'game-lenses',
    label: 'Game Lenses',
    shortLabel: 'Games',
    href: '/game-lenses',
    eyebrow: '04 / Playable Web Lenses',
    headline: 'Instant HTML5 Canvas & Web Lens Games',
    description:
      'Playable directly in your browser or inside Snapchat with native Leaderboard & persistent score APIs—zero downloads needed.',
    gradient: 'from-[#FFFC00]/25 via-lime-400/10 to-transparent',
  },
};

/**
 * Primary rich metadata registry for Lenses & Web Games.
 * New Lenses created by AI or added manually can be placed here OR in root `lenses.json`.
 * Entries are merged automatically by `slug` and sorted latest-first across the app.
 */
export const LENSES_REGISTRY: RichLensRecord[] = [
  {
    id: 'lens-005',
    slug: 'golden-mist-clock',
    name: 'Golden Mist Clock',
    title: 'Golden Mist Clock',
    category: 'filter-lenses',
    shortDescription:
      'Soft golden color grading with gusty edge blur and a centered live time & date clock.',
    description:
      'An atmospheric Filter Lens combining Soft Golden cinematic color grading, a gentle breeze-animated edge blur that keeps your subject crisp, and an elegant stacked live clock and date grouped right at screen center.',
    fullDescription:
      'An atmospheric Filter Lens combining Soft Golden cinematic color grading, a gentle breeze-animated edge blur that keeps your subject crisp, and an elegant stacked live clock and date grouped right at screen center.',
    howToUse:
      'Point the camera at your subject to apply Soft Golden color grading, gusty edge blur, and the live centered time & date overlay.',
    videoLink: 'https://youtube.com/shorts/rr8yk8PtLFE',
    hostedLensLink: 'https://lens.snap.com/experience/0731f099-32c0-46e1-9426-4d5cebb33899',
    snapchatUrl: 'https://www.snapchat.com/lens/500234065dad4ac89d20182816a5d9d3?utm=qr',
    snapcodeImage: '/assets/covers/golden-mist-clock.png',
    coverImage: '/assets/covers/golden-mist-clock.png',
    previewVideo: null,
    date: '2026-12-07',
    day: 'Monday',
    createdAt: '2026-12-07T06:46:00Z',
    updatedAt: '2026-12-07T06:46:00Z',
    status: 'draft',
    featuredInHero: true,
    featuredOnHome: true,
    isPlayableWebGame: false,
    playableEmbedPath: null,
    tags: ['filter', 'color-grading', 'blur', 'clock', 'aesthetic'],
  },
  {
    id: 'lens-004',
    slug: 'neon-pulse-tap',
    name: 'Neon Pulse Tap',
    title: 'Neon Pulse Tap',
    category: 'game-lenses',
    shortDescription:
      '20-second reflex target-tapper built as a playable Snapchat Web Lens.',
    description:
      'A lightweight HTML5 Canvas Web Lens arcade game with Snapchat leaderboard integration and persistent best-score tracking, playable directly inside Snapchat and on the web portfolio.',
    fullDescription:
      'A lightweight HTML5 Canvas Web Lens arcade game with Snapchat leaderboard integration and persistent best-score tracking, playable directly inside Snapchat and on the web portfolio.',
    howToUse:
      'Press Play and tap or click the pulsing neon targets as fast as possible within 20 seconds to beat your high score.',
    videoLink: null,
    hostedLensLink: null,
    snapchatUrl:
      'https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=sample-neon-pulse-tap',
    snapcodeImage: '/assets/snapcodes/neon-pulse-tap.png',
    coverImage: '/assets/covers/neon-pulse-tap.jpg',
    previewVideo: '/assets/previews/neon-pulse-tap.mp4',
    date: '2026-12-06',
    day: 'Sunday',
    createdAt: '2026-12-02T12:00:00Z',
    updatedAt: '2026-12-06T12:00:00Z',
    status: 'published',
    featuredInHero: true,
    featuredOnHome: true,
    isPlayableWebGame: true,
    playableEmbedPath: '/games/neon-pulse-tap/index.html',
    tags: ['web-lens', 'canvas', 'arcade', 'leaderboard'],
  },
  {
    id: 'lens-003',
    slug: 'blink-dodge-ar',
    name: 'Blink Dodge AR',
    title: 'Blink Dodge AR',
    category: 'ar-game-lenses',
    shortDescription:
      'Blink-controlled arcade runner where blinking jumps past obstacles.',
    description:
      'A fast-paced camera AR mini-game powered by eye-blink detection. Blink in real time to leap over incoming neon barriers and chain combo multipliers.',
    fullDescription:
      'A fast-paced camera AR mini-game powered by eye-blink detection. Blink in real time to leap over incoming neon barriers and chain combo multipliers.',
    howToUse:
      'Point the front camera at your face in good lighting and blink sharply to jump over incoming barriers.',
    videoLink: null,
    hostedLensLink: null,
    snapchatUrl: null,
    snapcodeImage: '/assets/snapcodes/blink-dodge-ar.png',
    coverImage: '/assets/covers/blink-dodge-ar.jpg',
    previewVideo: '/assets/previews/blink-dodge-ar.mp4',
    date: '2026-12-05',
    day: 'Saturday',
    createdAt: '2026-11-29T16:40:00Z',
    updatedAt: '2026-12-05T18:10:00Z',
    status: 'testing',
    featuredInHero: false,
    featuredOnHome: true,
    isPlayableWebGame: false,
    playableEmbedPath: null,
    tags: ['ar-game', 'blink-trigger', 'arcade', 'camera'],
  },
  {
    id: 'lens-002',
    slug: 'cyber-visor-hud',
    name: 'Cyber Visor HUD',
    title: 'Cyber Visor HUD',
    category: 'ar-track-lenses',
    shortDescription:
      'Face-tracked holographic visor with reactive neon telemetry.',
    description:
      'An interactive 3D face-tracking AR Lens featuring a curved holographic visor that tracks head pitch and yaw while animating subtle scanline telemetry around the wearer.',
    fullDescription:
      'An interactive 3D face-tracking AR Lens featuring a curved holographic visor that tracks head pitch and yaw while animating subtle scanline telemetry around the wearer.',
    howToUse:
      'Look into the camera and tilt your head left or right to watch the holographic visor telemetry respond in real time.',
    videoLink: null,
    hostedLensLink: null,
    snapchatUrl:
      'https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=sample-cyber-visor-hud',
    snapcodeImage: '/assets/snapcodes/cyber-visor-hud.png',
    coverImage: '/assets/covers/cyber-visor-hud.jpg',
    previewVideo: '/assets/previews/cyber-visor-hud.mp4',
    date: '2026-12-03',
    day: 'Thursday',
    createdAt: '2026-11-22T09:15:00Z',
    updatedAt: '2026-12-03T11:20:00Z',
    status: 'published',
    featuredInHero: false,
    featuredOnHome: true,
    isPlayableWebGame: false,
    playableEmbedPath: null,
    tags: ['ar-tracking', 'face-mesh', '3d', 'cyberpunk'],
  },
  {
    id: 'lens-001',
    slug: 'golden-hour-film',
    name: 'Golden Hour Film',
    title: 'Golden Hour Film',
    category: 'filter-lenses',
    shortDescription:
      'Warm 35mm analog LUT with subtle halation and soft film grain.',
    description:
      'A nostalgic 35mm color grading Lens tuned for outdoor portraits and golden hour lighting, combining warm highlight roll-off, subtle halation bloom, and organic 16mm grain.',
    fullDescription:
      'A nostalgic 35mm color grading Lens tuned for outdoor portraits and golden hour lighting, combining warm highlight roll-off, subtle halation bloom, and organic 16mm grain.',
    howToUse:
      'Aim at natural daylight or backlit portraits and tap the screen to toggle subtle film grain intensity.',
    videoLink: null,
    hostedLensLink: null,
    snapchatUrl:
      'https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=sample-golden-hour-film',
    snapcodeImage: '/assets/snapcodes/golden-hour-film.png',
    coverImage: '/assets/covers/golden-hour-film.jpg',
    previewVideo: '/assets/previews/golden-hour-film.mp4',
    date: '2026-12-01',
    day: 'Tuesday',
    createdAt: '2026-11-18T10:00:00Z',
    updatedAt: '2026-12-01T14:30:00Z',
    status: 'published',
    featuredInHero: true,
    featuredOnHome: true,
    isPlayableWebGame: false,
    playableEmbedPath: null,
    tags: ['filter', 'film', 'lut', 'portrait'],
  },
];

function formatDayName(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return 'Today';
  return parsed.toLocaleDateString('en-US', { weekday: 'long' });
}

function formatDateOnly(isoOrDate: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) return isoOrDate;
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return '2026-12-07';
  return parsed.toISOString().slice(0, 10);
}

interface RawJsonDatabase {
  version?: number;
  updatedAt?: string;
  lenses?: Array<Partial<RichLensRecord> & { id: string; slug: string; title: string; category: LensCategory }>;
}

const jsonDb = rawDatabase as RawJsonDatabase;

function mergeSources(): RichLensRecord[] {
  const bySlug = new Map<string, RichLensRecord>();

  for (const item of LENSES_REGISTRY) {
    bySlug.set(item.slug, item);
  }

  for (const raw of jsonDb.lenses ?? []) {
    const existing = bySlug.get(raw.slug);
    const updatedAt = raw.updatedAt || existing?.updatedAt || raw.createdAt || new Date().toISOString();
    const createdAt = raw.createdAt || existing?.createdAt || updatedAt;
    const date = raw.date || existing?.date || formatDateOnly(updatedAt);
    const day = raw.day || existing?.day || formatDayName(date);
    const title = raw.title || raw.name || existing?.title || raw.slug;
    const description =
      raw.description || raw.fullDescription || existing?.description || raw.shortDescription || '';

    bySlug.set(raw.slug, {
      id: raw.id || existing?.id || raw.slug,
      slug: raw.slug,
      name: raw.name || title,
      title,
      category: raw.category || existing?.category || 'filter-lenses',
      shortDescription: raw.shortDescription ?? existing?.shortDescription ?? description,
      description,
      fullDescription: raw.fullDescription ?? description,
      howToUse:
        raw.howToUse ??
        existing?.howToUse ??
        'Tap Try to launch the interactive Lens viewport or open directly in Snapchat.',
      videoLink: raw.videoLink !== undefined ? raw.videoLink : (existing?.videoLink ?? null),
      hostedLensLink:
        raw.hostedLensLink !== undefined ? raw.hostedLensLink : (existing?.hostedLensLink ?? null),
      snapchatUrl: raw.snapchatUrl !== undefined ? raw.snapchatUrl : (existing?.snapchatUrl ?? null),
      snapcodeImage:
        raw.snapcodeImage !== undefined ? raw.snapcodeImage : (existing?.snapcodeImage ?? null),
      coverImage: raw.coverImage !== undefined ? raw.coverImage : (existing?.coverImage ?? null),
      previewVideo:
        raw.previewVideo !== undefined ? raw.previewVideo : (existing?.previewVideo ?? null),
      date,
      day,
      createdAt,
      updatedAt,
      status: raw.status ?? existing?.status ?? 'draft',
      featuredInHero: raw.featuredInHero ?? existing?.featuredInHero ?? false,
      featuredOnHome: raw.featuredOnHome ?? existing?.featuredOnHome ?? true,
      isPlayableWebGame: raw.isPlayableWebGame ?? existing?.isPlayableWebGame ?? false,
      playableEmbedPath:
        raw.playableEmbedPath !== undefined
          ? raw.playableEmbedPath
          : (existing?.playableEmbedPath ?? null),
      tags: raw.tags ?? existing?.tags ?? [],
    });
  }

  return sortLenses(Array.from(bySlug.values()), 'latest');
}

export function getTimestamp(item: Pick<RichLensRecord, 'date' | 'updatedAt' | 'createdAt'>): number {
  const ts = new Date(item.updatedAt || item.date || item.createdAt).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

export function sortLenses(items: RichLensRecord[], order: SortOrder = 'latest'): RichLensRecord[] {
  const copy = [...items];
  if (order === 'oldest') {
    return copy.sort((a, b) => getTimestamp(a) - getTimestamp(b));
  }
  if (order === 'az') {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  return copy.sort((a, b) => getTimestamp(b) - getTimestamp(a));
}

export const LENSES_DATA: RichLensRecord[] = mergeSources();

export function getAllLenses(order: SortOrder = 'latest'): RichLensRecord[] {
  return sortLenses(LENSES_DATA, order);
}

export function getLensesByCategory(
  category: LensCategory,
  order: SortOrder = 'latest'
): RichLensRecord[] {
  return sortLenses(
    LENSES_DATA.filter((lens) => lens.category === category),
    order
  );
}

export function getFeaturedHomeLenses(
  category: LensCategory,
  order: SortOrder = 'latest'
): RichLensRecord[] {
  const inCategory = getLensesByCategory(category, order);
  const featured = inCategory.filter((lens) => lens.featuredOnHome);
  return featured.length > 0 ? featured : inCategory.slice(0, 3);
}

export function getFeaturedHeroLenses(): RichLensRecord[] {
  const hero = LENSES_DATA.filter((lens) => lens.featuredInHero);
  return hero.length > 0 ? hero : LENSES_DATA;
}

/**
 * Converts a YouTube Shorts, youtu.be, watch, or embed URL into a clean embed URL.
 */
export function getYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? '';
      } else {
        videoId = parsed.searchParams.get('v') ?? '';
      }
    }

    if (!videoId) return null;
    const cleanId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) return null;
    return `https://www.youtube.com/embed/${cleanId}?rel=0&modestbranding=1&playsinline=1`;
  } catch {
    return null;
  }
}

export function getCategoryIcon(category: LensCategory, className = 'h-6 w-6'): ReactNode {
  if (category === 'filter-lenses') return <Sparkles className={`${className} text-amber-300`} />;
  if (category === 'ar-track-lenses') return <ScanFace className={`${className} text-sky-300`} />;
  if (category === 'ar-game-lenses') return <Gamepad2 className={`${className} text-fuchsia-300`} />;
  return <Joystick className={`${className} text-[#FFFC00]`} />;
}
