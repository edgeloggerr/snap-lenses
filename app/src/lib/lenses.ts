import rawDatabase from '../../../lenses.json';

export type LensCategory =
  | 'filter-lenses'
  | 'ar-track-lenses'
  | 'ar-game-lenses'
  | 'game-lenses';

export type LensStatus = 'draft' | 'testing' | 'published';

export interface LensItem {
  id: string;
  slug: string;
  title: string;
  category: LensCategory;
  shortDescription: string;
  fullDescription: string;
  status: LensStatus;
  createdAt: string;
  updatedAt: string;
  snapchatUrl: string | null;
  snapcodeImage: string | null;
  coverImage: string | null;
  previewVideo: string | null;
  featuredInHero: boolean;
  featuredOnHome: boolean;
  isPlayableWebGame: boolean;
  playableEmbedPath: string | null;
  tags: string[];
}

export interface LensesDatabase {
  version: number;
  updatedAt: string;
  lenses: LensItem[];
}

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

const database = rawDatabase as LensesDatabase;

export function getAllLenses(): LensItem[] {
  return [...(database.lenses ?? [])].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getLensesByCategory(category: LensCategory): LensItem[] {
  return getAllLenses().filter((lens) => lens.category === category);
}

export function getFeaturedHomeLenses(category: LensCategory): LensItem[] {
  const inCategory = getLensesByCategory(category);
  const featured = inCategory.filter((lens) => lens.featuredOnHome);
  return featured.length > 0 ? featured : inCategory.slice(0, 3);
}

export function getFeaturedHeroLenses(): LensItem[] {
  const all = getAllLenses();
  const hero = all.filter((lens) => lens.featuredInHero);
  return hero.length > 0 ? hero : all;
}

export function getDatabaseUpdatedAt(): string {
  return database.updatedAt;
}
