import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  Menu,
  QrCode,
  RotateCcw,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  getCategoryIcon,
  getYouTubeEmbedUrl,
  sortLenses,
  type LensItem,
  type SortOrder,
} from '../data/data';
import { trackEvent } from '../lib/analytics';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

interface TryShortsFeedProps {
  lenses: LensItem[];
}

const MENU_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Filter Lenses', href: '/filter-lenses' },
  { label: 'AR Track Lenses', href: '/ar-track-lenses' },
  { label: 'AR Game Lenses', href: '/ar-game-lenses' },
  { label: 'Game Lenses', href: '/game-lenses' },
  { label: 'Blog', href: '/blog' },
];

export default function TryShortsFeed({ lenses }: TryShortsFeedProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'webar' | 'video'>('webar');
  const [reloadSeed, setReloadSeed] = useState(0);
  const [snapcodeLens, setSnapcodeLens] = useState<LensItem | null>(null);
  const [showHowTo, setShowHowTo] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollPrompt, setShowScrollPrompt] = useState(false);
  const [cameraActive, setCameraActive] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const initializedSlugRef = useRef(false);

  const orderedLenses = useMemo(() => sortLenses(lenses, sortOrder), [lenses, sortOrder]);
  const activeLens = orderedLenses[activeIndex] ?? orderedLenses[0];
  const hasNextLens = activeIndex < orderedLenses.length - 1;

  // Jump to ?lens=<slug> on first mount
  useEffect(() => {
    if (initializedSlugRef.current || orderedLenses.length === 0) return;
    initializedSlugRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get('lens');
    const requestedMode = params.get('mode');
    if (requestedMode === 'video') {
      setViewMode('video');
    }

    if (requestedSlug) {
      const idx = orderedLenses.findIndex((item) => item.slug === requestedSlug);
      if (idx >= 0) {
        setActiveIndex(idx);
        requestAnimationFrame(() => {
          const el = feedRef.current?.children[idx] as HTMLElement | undefined;
          el?.scrollIntoView({ behavior: 'auto' });
        });
      }
    }
  }, [orderedLenses]);

  // "Scroll down" prompt: fades in every 10 seconds of watching and fades out after 5 seconds
  useEffect(() => {
    setShowScrollPrompt(false);
    if (!hasNextLens) return;

    let hideTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setShowScrollPrompt(true);
      if (hideTimeout) window.clearTimeout(hideTimeout);
      hideTimeout = window.setTimeout(() => {
        setShowScrollPrompt(false);
      }, 5000);
    }, 10000);

    return () => {
      window.clearInterval(interval);
      if (hideTimeout) window.clearTimeout(hideTimeout);
    };
  }, [activeIndex, hasNextLens]);

  // Track active Lens impression in GA4 + update query string cleanly
  useEffect(() => {
    if (!activeLens) return;
    trackEvent('lens_try_view', {
      lens_id: activeLens.id,
      lens_slug: activeLens.slug,
      lens_title: activeLens.title,
      lens_category: activeLens.category,
      feed_index: activeIndex,
      view_mode: viewMode,
    });

    const url = new URL(window.location.href);
    url.searchParams.set('lens', activeLens.slug);
    window.history.replaceState({}, '', url.toString());
  }, [activeIndex, activeLens, viewMode]);

  // Auto camera preview for lenses without hostedLensLink / playableEmbedPath
  useEffect(() => {
    const stopStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const needsLocalCameraPreview =
      activeLens &&
      viewMode === 'webar' &&
      !activeLens.hostedLensLink &&
      !(activeLens.isPlayableWebGame && activeLens.playableEmbedPath) &&
      cameraActive;

    if (!needsLocalCameraPreview) {
      stopStream();
      return;
    }

    let cancelled = false;
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera preview unavailable in this browser context.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError('Allow camera access to preview this Lens frame live.');
        }
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [activeLens, viewMode, cameraActive, reloadSeed]);

  const scrollToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(orderedLenses.length - 1, nextIndex));
      const child = feedRef.current?.children[clamped] as HTMLElement | undefined;
      child?.scrollIntoView({ behavior: 'smooth' });
      setActiveIndex(clamped);
    },
    [orderedLenses.length]
  );

  // Sync activeIndex from vertical snap scroll
  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;

    let rafId = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const slideHeight = container.clientHeight || window.innerHeight;
        const idx = Math.round(container.scrollTop / slideHeight);
        if (idx >= 0 && idx < orderedLenses.length && idx !== activeIndex) {
          setActiveIndex(idx);
          setShowHowTo(false);
        }
      });
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', onScroll);
    };
  }, [activeIndex, orderedLenses.length]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'j') {
        event.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (event.key === 'ArrowUp' || event.key === 'k') {
        event.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (event.key === 'Escape') {
        setSnapcodeLens(null);
        setShowHowTo(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, scrollToIndex]);

  if (!activeLens) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-black text-zinc-400">
        No lenses available to try yet.
      </div>
    );
  }

  return (
    <div
      data-force-dark
      className="relative h-[100dvh] w-full overflow-hidden bg-black text-white"
    >
      {/* Top Overlay Bar: Brand Logo Left + Burger Menu Right (native mobile & desktop) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-3 sm:px-6">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <a
            href="/"
            data-track-name="try_brand_home"
            className="inline-flex items-center gap-2 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-md border border-white/10 transition-colors hover:border-[#FFFC00]/50"
          >
            <BrandLogo forceWhiteText />
          </a>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {/* Desktop sort + back quick controls */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="/"
              data-track-name="try_exit_home"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3.5 text-xs font-bold text-white backdrop-blur-md transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </a>

            <div className="flex items-center rounded-full border border-white/15 bg-black/65 p-1 backdrop-blur-md">
              {(['latest', 'oldest'] as const).map((ord) => (
                <button
                  key={ord}
                  type="button"
                  onClick={() => {
                    setSortOrder(ord);
                    setActiveIndex(0);
                    feedRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                    sortOrder === ord
                      ? 'bg-[#FFFC00] text-[#0A0A0B]'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {ord}
                </button>
              ))}
            </div>

            <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-bold text-zinc-200 backdrop-blur-md">
              {activeIndex + 1} / {orderedLenses.length}
            </span>
          </div>

          {/* Burger Nav Opener (Top-Right) */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            data-track-name="try_burger_menu_toggle"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00] cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Burger Slide-Over Menu Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          onClick={() => setMenuOpen(false)}
        >
          <nav
            aria-label="Try Feed Navigation"
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-xs flex-col justify-between border-l border-white/15 bg-[#0A0A0B] p-6 pt-[max(20px,env(safe-area-inset-top))]"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <BrandLogo forceWhiteText />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">
                <p className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
                  Sort Feed ({activeIndex + 1} / {orderedLenses.length})
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(['latest', 'oldest'] as const).map((ord) => (
                    <button
                      key={ord}
                      type="button"
                      onClick={() => {
                        setSortOrder(ord);
                        setActiveIndex(0);
                        feedRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                        setMenuOpen(false);
                      }}
                      className={`rounded-xl py-2 text-xs font-bold uppercase cursor-pointer ${
                        sortOrder === ord
                          ? 'bg-[#FFFC00] text-[#0A0A0B]'
                          : 'border border-white/15 bg-white/5 text-zinc-200'
                      }`}
                    >
                      {ord}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="mt-6 space-y-1.5">
                {MENU_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-[#FFFC00]"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-50" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-white/10 pt-4">
              <ThemeToggle showLabel className="w-full" />
            </div>
          </nav>
        </div>
      )}

      {/* Vertical Shorts Snap Feed */}
      <div
        ref={feedRef}
        className="h-[100dvh] w-full overflow-y-scroll snap-y snap-mandatory bg-black"
      >
        {orderedLenses.map((lens, idx) => {
          const isActive = idx === activeIndex;
          const catMeta = CATEGORY_META[lens.category];
          const youtubeEmbed = getYouTubeEmbedUrl(lens.videoLink);
          const hasHostedWebAR = Boolean(lens.hostedLensLink);
          const hasPlayableGame = Boolean(lens.isPlayableWebGame && lens.playableEmbedPath);

          return (
            <section
              key={lens.id}
              aria-label={`Try ${lens.title}`}
              className="relative flex h-[100dvh] w-full snap-start items-center justify-center bg-black p-0 md:px-6 md:pt-16 md:pb-6"
            >
              {/* Mobile: Full-Screen Native App View | Desktop: Centered 9:16 Screen + Side Rail */}
              <div className="relative flex h-full w-full items-center justify-center md:h-auto md:w-auto md:gap-5">
                {/* Camera / WebAR / Game Screen */}
                <div
                  data-cursor="try"
                  className="relative h-[100dvh] w-full overflow-hidden rounded-none border-0 bg-[#0A0A0B] md:aspect-[9/16] md:h-[min(82dvh,740px)] md:w-auto md:max-w-[420px] md:rounded-[40px] md:border-2 md:border-white/15 md:shadow-[0_0_90px_rgba(255,252,0,0.08)]"
                >
                  {isActive ? (
                    viewMode === 'video' && youtubeEmbed ? (
                      <iframe
                        key={`yt-${lens.id}-${reloadSeed}`}
                        src={youtubeEmbed}
                        title={`${lens.title} YouTube Short`}
                        className="h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : hasHostedWebAR && lens.hostedLensLink ? (
                      <iframe
                        key={`webar-${lens.id}-${reloadSeed}`}
                        src={lens.hostedLensLink}
                        title={`${lens.title} Hosted WebAR Lens`}
                        className="h-full w-full border-0"
                        allow="camera; microphone; autoplay; fullscreen; gyroscope; accelerometer"
                        allowFullScreen
                      />
                    ) : hasPlayableGame && lens.playableEmbedPath ? (
                      <iframe
                        key={`game-${lens.id}-${reloadSeed}`}
                        src={lens.playableEmbedPath}
                        title={`${lens.title} Web Lens Game`}
                        className="h-full w-full border-0"
                        allow="autoplay; fullscreen"
                      />
                    ) : (
                      /* Native Fullscreen Live Camera Preview Stage */
                      <div className="relative flex h-full w-full flex-col justify-between bg-[#0A0A0B]">
                        {cameraActive && !cameraError ? (
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#141416] to-[#0A0A0B] p-6 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
                              {getCategoryIcon(lens.category, 'h-8 w-8')}
                            </div>
                            <p className="mt-4 font-display text-base font-bold text-white">
                              {lens.title}
                            </p>
                            <p className="mt-2 max-w-xs text-xs leading-relaxed text-zinc-400">
                              {cameraError ||
                                'Enable camera preview or open on Snapchat to try this Lens.'}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setCameraActive(true);
                                setReloadSeed((s) => s + 1);
                              }}
                              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FFFC00] px-5 py-2.5 text-xs font-bold text-[#0A0A0B] cursor-pointer"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              Enable Camera
                            </button>
                          </div>
                        )}

                        <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-20 md:pt-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-wider text-[#FFFC00] uppercase backdrop-blur-md">
                            <Sparkles className="h-3 w-3" />
                            Camera Live
                          </span>
                          <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-zinc-200 backdrop-blur-md">
                            {lens.status}
                          </span>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#101012] p-6 text-center">
                      {getCategoryIcon(lens.category, 'h-10 w-10')}
                      <p className="mt-3 font-display text-lg font-bold text-white">
                        {lens.title}
                      </p>
                    </div>
                  )}

                  {/* Bottom Lens Info Overlay inside the Fullscreen Camera View */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-4 pt-14 pb-[max(44px,calc(env(safe-area-inset-bottom)+34px))] pr-18 md:px-5 md:pb-5 md:pr-5">
                    <div className="flex items-center gap-2 text-[10px] font-bold tracking-wider text-[#FFFC00] uppercase">
                      <span>{catMeta.shortLabel}</span>
                      <span className="text-zinc-500">•</span>
                      <span className="text-zinc-200">
                        {lens.day}, {lens.date}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-extrabold text-white leading-tight">
                      {lens.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200 line-clamp-2">
                      {lens.shortDescription}
                    </p>

                    {showHowTo && isActive && (
                      <div className="pointer-events-auto mt-2.5 rounded-2xl border border-[#FFFC00]/35 bg-black/85 p-3 text-xs leading-relaxed text-zinc-200 backdrop-blur-md">
                        <span className="font-bold text-[#FFFC00]">How to use: </span>
                        {lens.howToUse}
                      </div>
                    )}
                  </div>

                  {/* Mobile Bottom "Scroll down" Prompt: Fades in every 10s, fades out after 5s */}
                  {isActive && hasNextLens && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 bottom-[max(10px,env(safe-area-inset-bottom))] z-30 flex justify-center transition-opacity duration-700 md:hidden ${
                        showScrollPrompt ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold tracking-wider text-white/90 uppercase backdrop-blur-md border border-white/15">
                        Scroll down
                      </span>
                    </div>
                  )}
                </div>

                {/* Native Action Buttons: Overlaid on Camera View (Mobile) | Side Rail (Desktop) */}
                <aside
                  aria-label="Lens try controls"
                  className="absolute right-3 bottom-[max(56px,calc(env(safe-area-inset-bottom)+48px))] z-30 flex flex-col items-center gap-2.5 md:static md:z-auto md:gap-3"
                >
                  {/* Desktop-only Up Button (hidden on mobile) */}
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => scrollToIndex(activeIndex - 1)}
                    aria-label="Previous Lens"
                    className="hidden md:flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#141416] text-white transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>

                  {youtubeEmbed && (
                    <button
                      type="button"
                      onClick={() =>
                        setViewMode((m) => (m === 'webar' ? 'video' : 'webar'))
                      }
                      aria-label={
                        viewMode === 'webar' ? 'Watch YouTube Short demo' : 'Switch to WebAR view'
                      }
                      title={viewMode === 'webar' ? 'Watch Demo Short' : 'Try WebAR'}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                        viewMode === 'video'
                          ? 'border-[#FFFC00] bg-[#FFFC00] text-[#0A0A0B]'
                          : 'border-white/20 bg-black/55 text-white hover:border-[#FFFC00] hover:text-[#FFFC00] md:bg-[#141416]'
                      }`}
                    >
                      <Video className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowHowTo((s) => !s)}
                    aria-label="Toggle how to use"
                    title="How to use"
                    className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                      showHowTo
                        ? 'border-[#FFFC00] bg-[#FFFC00] text-[#0A0A0B]'
                        : 'border-white/20 bg-black/55 text-white hover:border-[#FFFC00] hover:text-[#FFFC00] md:bg-[#141416]'
                    }`}
                  >
                    <Info className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setReloadSeed((s) => s + 1)}
                    aria-label="Reload Lens viewport"
                    title="Reload Lens"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00] md:bg-[#141416] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSnapcodeLens(lens)}
                    aria-label={`Snapcode for ${lens.title}`}
                    title="Snapcode"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00] md:bg-[#141416] cursor-pointer"
                  >
                    <QrCode className="h-4 w-4" />
                  </button>

                  {(lens.hostedLensLink || lens.snapchatUrl) && (
                    <a
                      href={lens.hostedLensLink || lens.snapchatUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      data-lens-slug={lens.slug}
                      data-track-name={`try_open_external_${lens.slug}`}
                      aria-label={`Open ${lens.title} in Snapchat`}
                      title="Open in Snapchat"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFFC00] text-[#0A0A0B] shadow-lg transition-transform hover:scale-105"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}

                  {/* Desktop-only Down Button (hidden on mobile) */}
                  <button
                    type="button"
                    disabled={activeIndex === orderedLenses.length - 1}
                    onClick={() => scrollToIndex(activeIndex + 1)}
                    aria-label="Next Lens"
                    className="hidden md:flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#141416] text-white transition-colors hover:border-[#FFFC00] hover:text-[#FFFC00] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </button>
                </aside>
              </div>
            </section>
          );
        })}
      </div>

      {/* Snapcode Modal */}
      {snapcodeLens && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setSnapcodeLens(null)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-[#141416] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSnapcodeLens(null)}
              aria-label="Close Snapcode"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mt-2 flex h-44 w-44 items-center justify-center rounded-3xl border-4 border-[#FFFC00] bg-[#FFFC00] text-[#0A0A0B]">
              <QrCode className="h-24 w-24 stroke-[1.6]" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-white">
              {snapcodeLens.title}
            </h3>
            <p className="mt-1.5 text-xs text-zinc-400">
              {snapcodeLens.howToUse}
            </p>
            {(snapcodeLens.hostedLensLink || snapcodeLens.snapchatUrl) && (
              <a
                href={snapcodeLens.hostedLensLink || snapcodeLens.snapchatUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFC00] px-5 py-3 text-xs font-bold text-[#0A0A0B]"
              >
                <span>Open Lens</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
