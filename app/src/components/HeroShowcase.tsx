import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Joystick,
  Pause,
  Play,
  ScanFace,
  Sparkles,
} from 'lucide-react';
import type { LensItem } from '../lib/lenses';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  tagline: string;
  ctaLabel: string;
  ctaHref: string;
  badge: string;
  accent: string;
  bgGradient: string;
  kind: 'studio' | 'filter' | 'track' | 'argame' | 'webgame' | 'craft';
}

interface HeroShowcaseProps {
  featuredLenses: LensItem[];
}

const AUTO_INTERVAL_MS = 2800;
const INTERACTION_PAUSE_MS = 6000;

function getRelativeOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function HeroShowcase({ featuredLenses }: HeroShowcaseProps) {
  const slides: HeroSlide[] = useMemo(() => {
    const byCategory = new Map(featuredLenses.map((item) => [item.category, item]));
    const filterLens = byCategory.get('filter-lenses');
    const trackLens = byCategory.get('ar-track-lenses');
    const arGameLens = byCategory.get('ar-game-lenses');
    const webGameLens = byCategory.get('game-lenses');

    return [
      {
        id: 'studio-intro',
        eyebrow: 'Snapchat Lens & Web Game Studio',
        title: 'AR Worlds Built for Instant Play.',
        tagline:
          'From 35mm camera shaders and spatial face tracking to 60fps HTML5 Web Lenses you can play right inside Snapchat and your browser.',
        ctaLabel: 'Explore Game Lenses',
        ctaHref: '/game-lenses',
        badge: 'Portfolio 2026',
        accent: '#FFFC00',
        bgGradient:
          'radial-gradient(circle at 70% 25%, rgba(255,252,0,0.22), transparent 55%), radial-gradient(circle at 20% 80%, rgba(56,189,248,0.16), transparent 50%), linear-gradient(135deg, #0A0A0B 0%, #141418 55%, #0D0E12 100%)',
        kind: 'studio',
      },
      {
        id: 'slide-filter',
        eyebrow: '01 / Filter Lenses',
        title: filterLens?.title ?? 'Golden Hour Film',
        tagline:
          filterLens?.shortDescription ??
          'Warm 35mm analog LUTs, halation glow, and real-time portrait shaders.',
        ctaLabel: 'Browse Filter Lenses',
        ctaHref: '/filter-lenses',
        badge: 'Camera Shader',
        accent: '#FBBF24',
        bgGradient:
          'radial-gradient(circle at 65% 30%, rgba(251,191,36,0.28), transparent 52%), radial-gradient(circle at 25% 75%, rgba(249,115,22,0.18), transparent 52%), linear-gradient(135deg, #100C08 0%, #1B140E 60%, #0A0A0B 100%)',
        kind: 'filter',
      },
      {
        id: 'slide-track',
        eyebrow: '02 / AR Track Lenses',
        title: trackLens?.title ?? 'Cyber Visor HUD',
        tagline:
          trackLens?.shortDescription ??
          'Precision 3D face meshes, hand tracking, and gyro-reactive spatial overlays.',
        ctaLabel: 'Explore AR Track',
        ctaHref: '/ar-track-lenses',
        badge: 'Face & Spatial AR',
        accent: '#38BDF8',
        bgGradient:
          'radial-gradient(circle at 72% 28%, rgba(56,189,248,0.28), transparent 52%), radial-gradient(circle at 22% 72%, rgba(99,102,241,0.18), transparent 55%), linear-gradient(135deg, #080E14 0%, #101926 58%, #0A0A0B 100%)',
        kind: 'track',
      },
      {
        id: 'slide-argame',
        eyebrow: '03 / AR Game Lenses',
        title: arGameLens?.title ?? 'Blink Dodge AR',
        tagline:
          arGameLens?.shortDescription ??
          'Blink-controlled camera arcade runners engineered for high-score replays.',
        ctaLabel: 'See AR Games',
        ctaHref: '/ar-game-lenses',
        badge: 'Camera Arcade',
        accent: '#E879F9',
        bgGradient:
          'radial-gradient(circle at 68% 30%, rgba(232,121,249,0.26), transparent 54%), radial-gradient(circle at 25% 78%, rgba(168,85,247,0.2), transparent 52%), linear-gradient(135deg, #120916 0%, #1D1024 58%, #0A0A0B 100%)',
        kind: 'argame',
      },
      {
        id: 'slide-webgame',
        eyebrow: '04 / Playable Web Lens',
        title: webGameLens?.title ?? 'Neon Pulse Tap',
        tagline:
          webGameLens?.shortDescription ??
          'Zero-install HTML5 Canvas reflex games with Snapchat Leaderboard integration.',
        ctaLabel: 'Play Now in Browser',
        ctaHref: '/game-lenses',
        badge: 'Playable Live',
        accent: '#FFFC00',
        bgGradient:
          'radial-gradient(circle at 62% 28%, rgba(255,252,0,0.28), transparent 50%), radial-gradient(circle at 25% 80%, rgba(132,204,22,0.18), transparent 55%), linear-gradient(135deg, #0C0F08 0%, #14190E 58%, #0A0A0B 100%)',
        kind: 'webgame',
      },
      {
        id: 'slide-craft',
        eyebrow: 'Engineering & AI Pipeline',
        title: 'Recipes, Shaders & Web APIs.',
        tagline:
          'Discover how EasyLens CLI, online recipe validation, and Vite Web Lens builds power every release.',
        ctaLabel: 'Read Engineering Blog',
        ctaHref: '/blog',
        badge: 'Behind the Scenes',
        accent: '#34D399',
        bgGradient:
          'radial-gradient(circle at 68% 26%, rgba(52,211,153,0.24), transparent 52%), radial-gradient(circle at 22% 78%, rgba(255,252,0,0.12), transparent 50%), linear-gradient(135deg, #08120E 0%, #101E19 60%, #0A0A0B 100%)',
        kind: 'craft',
      },
      {
        id: 'slide-beta',
        eyebrow: 'Early Access & Private Drops',
        title: 'Test Unreleased AR Builds.',
        tagline:
          'Play live Web Lens prototypes right here or unlock private Snapcodes before public release.',
        ctaLabel: 'Launch Web Arcade',
        ctaHref: '/game-lenses',
        badge: 'Beta Squad',
        accent: '#FFFC00',
        bgGradient:
          'radial-gradient(circle at 50% 30%, rgba(255,252,0,0.22), transparent 54%), radial-gradient(circle at 80% 75%, rgba(244,63,94,0.16), transparent 50%), linear-gradient(135deg, #0E0B12 0%, #17141A 60%, #0A0A0B 100%)',
        kind: 'studio',
      },
    ];
  }, [featuredLenses]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const pauseTimerRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);
  const lastWheelRef = useRef<number>(0);

  const total = slides.length;

  const pauseTemporarily = useCallback(() => {
    setIsAutoPaused(true);
    setProgress(0);
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
    }
    pauseTimerRef.current = window.setTimeout(() => {
      setIsAutoPaused(false);
    }, INTERACTION_PAUSE_MS);
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, fromUser = true) => {
      const normalized = ((nextIndex % total) + total) % total;
      setActiveIndex(normalized);
      setProgress(0);
      if (fromUser) {
        pauseTemporarily();
      }
    },
    [pauseTemporarily, total]
  );

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || isAutoPaused) {
      return;
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / AUTO_INTERVAL_MS) * 100);
      setProgress(pct);
      if (elapsed >= AUTO_INTERVAL_MS) {
        setActiveIndex((prev) => (prev + 1) % total);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, isAutoPaused, total]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('a, button')) return;
    pointerStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (pointerStartXRef.current === null) return;
    const deltaX = event.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      goToSlide(deltaX < 0 ? activeIndex + 1 : activeIndex - 1, true);
    }
  };

  const handleWheel = (event: ReactWheelEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - lastWheelRef.current < 550) return;

    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 22) {
      lastWheelRef.current = now;
      goToSlide(event.deltaX > 0 ? activeIndex + 1 : activeIndex - 1, true);
    }
  };

  const currentSlide = slides[activeIndex];

  return (
    <section
      data-force-dark
      aria-label="Featured Snapchat Lenses Showcase"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      className="relative h-[100dvh] w-full overflow-hidden bg-[#0A0A0B] select-none touch-pan-y"
    >
      {/* Slides Stage */}
      <div className="relative h-full w-full">
        {slides.map((slide, index) => {
          const offset = getRelativeOffset(index, activeIndex, total);
          const isActive = offset === 0;
          const isNext = offset === 1;
          const isPrev = offset === -1;

          let frameClass =
            'pointer-events-none opacity-0 scale-75 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55dvh] rounded-[36px] z-0';

          if (isActive) {
            frameClass =
              'inset-0 w-full h-full rounded-none opacity-100 scale-100 z-10';
          } else if (isNext) {
            frameClass =
              'right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 w-[92px] h-[160px] sm:w-[190px] sm:h-[290px] lg:w-[240px] lg:h-[360px] rounded-[24px] sm:rounded-[34px] opacity-85 hover:opacity-100 scale-95 hover:scale-100 z-20 cursor-pointer border border-white/15 shadow-2xl shadow-black/70';
          } else if (isPrev) {
            frameClass =
              'left-3 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 w-[92px] h-[160px] sm:w-[190px] sm:h-[290px] lg:w-[240px] lg:h-[360px] rounded-[24px] sm:rounded-[34px] opacity-75 hover:opacity-100 scale-95 hover:scale-100 z-20 cursor-pointer border border-white/15 shadow-2xl shadow-black/70';
          }

          return (
            <article
              key={slide.id}
              onClick={!isActive && (isNext || isPrev) ? () => goToSlide(index, true) : undefined}
              style={{ background: slide.bgGradient }}
              className={`absolute overflow-hidden transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${frameClass}`}
              aria-hidden={!isActive}
            >
              {/* Subtle Architectural Grid Overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />

              {/* Active Slide Full-Viewport Content */}
              {isActive ? (
                <div className="relative mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-16 text-center sm:px-28 lg:px-40">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-1.5 text-[11px] font-bold tracking-widest text-white uppercase backdrop-blur-md">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: slide.accent }}
                    />
                    {slide.eyebrow}
                  </div>

                  <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.04]">
                    {slide.title}
                  </h1>

                  <p className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-200 sm:text-lg">
                    {slide.tagline}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={slide.ctaHref}
                      className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#FFFC00] px-7 text-sm font-bold text-[#0A0A0B] shadow-lg shadow-[#FFFC00]/20 transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>

                    <a
                      href="#featured-categories"
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-6 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15"
                    >
                      Browse All Categories
                    </a>
                  </div>
                </div>
              ) : (
                /* Shrunk Adjacent Rounded Preview Card */
                <div className="relative flex h-full w-full flex-col justify-between bg-black/35 p-3 sm:p-5 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0A0A0B]"
                      style={{ backgroundColor: slide.accent }}
                    >
                      {slide.kind === 'filter' && <Sparkles className="h-3.5 w-3.5" />}
                      {slide.kind === 'track' && <ScanFace className="h-3.5 w-3.5" />}
                      {slide.kind === 'argame' && <Gamepad2 className="h-3.5 w-3.5" />}
                      {slide.kind === 'webgame' && <Joystick className="h-3.5 w-3.5" />}
                      {(slide.kind === 'studio' || slide.kind === 'craft') && (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <span className="hidden rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300 sm:inline">
                      {isNext ? 'Next' : 'Prev'}
                    </span>
                  </div>

                  <div>
                    <p className="hidden text-[10px] font-semibold tracking-wider text-zinc-400 uppercase sm:block">
                      {slide.badge}
                    </p>
                    <p className="mt-1 font-display text-xs font-bold leading-snug text-white sm:text-base line-clamp-2">
                      {slide.title}
                    </p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom Controls & Auto-Progress Indicator */}
      <div className="pointer-events-none absolute inset-x-0 bottom-24 z-30 flex items-center justify-center px-4 md:bottom-8">
        <div className="pointer-events-auto glass-panel flex items-center gap-3 rounded-full px-3.5 py-2 shadow-xl">
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1, true)}
            aria-label="Previous showcase slide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide indicators">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  onClick={() => goToSlide(idx, true)}
                  className="relative h-2 overflow-hidden rounded-full bg-white/20 transition-all duration-300 cursor-pointer"
                  style={{ width: active ? 42 : 10 }}
                >
                  {active && (
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-[#FFFC00]"
                      style={{
                        width: isAutoPaused ? '100%' : `${progress}%`,
                        opacity: isAutoPaused ? 0.55 : 1,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1, true)}
            aria-label="Next showcase slide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsAutoPaused((p) => !p)}
            aria-label={isAutoPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            title={isAutoPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            className="hidden h-8 w-8 items-center justify-center rounded-full border-l border-white/10 pl-1 text-zinc-300 transition-colors hover:text-[#FFFC00] sm:flex cursor-pointer"
          >
            {isAutoPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Screen-reader live status */}
      <span className="sr-only" aria-live="polite">
        Slide {activeIndex + 1} of {total}: {currentSlide.title}
      </span>
    </section>
  );
}
