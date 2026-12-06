import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Gamepad2,
  Joystick,
  Play,
  QrCode,
  RotateCcw,
  ScanFace,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { LensItem } from '../lib/lenses';

interface LensExplorerProps {
  lenses: LensItem[];
  enableTagFilter?: boolean;
  showPlayablePlayer?: boolean;
  highlightLeaderboard?: boolean;
  emptyMessage?: string;
}

const STATUS_BADGE: Record<LensItem['status'], string> = {
  published: 'border-[#FFFC00]/40 bg-[#FFFC00]/15 text-[#FFFC00]',
  testing: 'border-cyan-400/40 bg-cyan-400/15 text-cyan-300',
  draft: 'border-zinc-500/40 bg-zinc-500/15 text-zinc-300',
};

const CATEGORY_GRADIENT: Record<LensItem['category'], string> = {
  'filter-lenses': 'from-amber-500/25 via-orange-500/10 to-[#141416]',
  'ar-track-lenses': 'from-sky-500/25 via-indigo-500/10 to-[#141416]',
  'ar-game-lenses': 'from-fuchsia-500/25 via-purple-500/10 to-[#141416]',
  'game-lenses': 'from-[#FFFC00]/25 via-lime-500/10 to-[#141416]',
};

function CategoryGlyph({ category }: { category: LensItem['category'] }) {
  if (category === 'filter-lenses') return <Sparkles className="h-7 w-7 text-amber-300" />;
  if (category === 'ar-track-lenses') return <ScanFace className="h-7 w-7 text-sky-300" />;
  if (category === 'ar-game-lenses') return <Gamepad2 className="h-7 w-7 text-fuchsia-300" />;
  return <Joystick className="h-7 w-7 text-[#FFFC00]" />;
}

export default function LensExplorer({
  lenses,
  enableTagFilter = true,
  showPlayablePlayer = false,
  highlightLeaderboard = false,
  emptyMessage = 'No lenses found in this category yet.',
}: LensExplorerProps) {
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [snapcodeLens, setSnapcodeLens] = useState<LensItem | null>(null);
  const [activeGameLens, setActiveGameLens] = useState<LensItem | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const tags = useMemo(() => {
    const set = new Set<string>();
    lenses.forEach((lens) => lens.tags.forEach((tag) => set.add(tag)));
    return ['all', ...Array.from(set)];
  }, [lenses]);

  const filteredLenses = useMemo(() => {
    if (selectedTag === 'all') return lenses;
    return lenses.filter((lens) => lens.tags.includes(selectedTag));
  }, [lenses, selectedTag]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSnapcodeLens(null);
        setActiveGameLens(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div>
      {/* Filter Pills */}
      {enableTagFilter && tags.length > 1 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {tags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide uppercase transition-all duration-300 cursor-pointer ${
                  active
                    ? 'bg-[#FFFC00] text-[#0A0A0B]'
                    : 'border border-white/10 bg-[#141416] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {tag === 'all' ? `All (${lenses.length})` : `#${tag}`}
              </button>
            );
          })}
        </div>
      )}

      {/* Grid */}
      {filteredLenses.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#141416] p-12 text-center text-zinc-400">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLenses.map((lens) => {
            const imgBroken = !lens.coverImage || failedImages[lens.id];
            const isPlayable = showPlayablePlayer && lens.isPlayableWebGame && lens.playableEmbedPath;

            return (
              <article
                key={lens.id}
                data-reveal
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141416] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#FFFC00]/40"
              >
                {/* Cover Artwork / Fallback */}
                <div
                  className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${
                    CATEGORY_GRADIENT[lens.category]
                  }`}
                >
                  {!imgBroken && lens.coverImage ? (
                    <img
                      src={lens.coverImage}
                      alt={lens.title}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [lens.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-black/40 backdrop-blur-md">
                        <CategoryGlyph category={lens.category} />
                      </div>
                      <span className="mt-3 font-display text-xs font-bold tracking-widest text-zinc-300 uppercase">
                        {lens.category.replace('-', ' ')}
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md ${
                        STATUS_BADGE[lens.status]
                      }`}
                    >
                      {lens.status}
                    </span>
                    {highlightLeaderboard && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#FFFC00]/35 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-[#FFFC00] backdrop-blur-md">
                        <Trophy className="h-3 w-3" />
                        High Score
                      </span>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-[#FFFC00] transition-colors">
                    {lens.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {lens.fullDescription || lens.shortDescription}
                  </p>

                  {/* Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {lens.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6">
                    {isPlayable && (
                      <button
                        type="button"
                        onClick={() => {
                          setIframeKey((k) => k + 1);
                          setActiveGameLens(lens);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFFC00] px-4 py-2.5 text-xs font-bold text-[#0A0A0B] transition-transform duration-300 hover:scale-[1.02] cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play Now
                      </button>
                    )}

                    {lens.snapchatUrl && (
                      <a
                        href={lens.snapchatUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                          isPlayable
                            ? 'border border-white/15 bg-white/5 text-white hover:border-[#FFFC00]/50 hover:text-[#FFFC00]'
                            : 'flex-1 bg-[#FFFC00] text-[#0A0A0B] hover:bg-yellow-300'
                        }`}
                      >
                        <span>
                          {showPlayablePlayer
                            ? 'Play on Snapchat (Leaderboard)'
                            : 'Open in Snapchat'}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => setSnapcodeLens(lens)}
                      aria-label={`View Snapcode for ${lens.title}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#FFFC00]/50 hover:text-[#FFFC00] cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>Snapcode</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Snapcode Modal */}
      {snapcodeLens && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="snapcode-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSnapcodeLens(null)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-[#141416] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSnapcodeLens(null)}
              aria-label="Close Snapcode modal"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mt-2 flex h-52 w-52 items-center justify-center overflow-hidden rounded-3xl border-4 border-[#FFFC00] bg-[#FFFC00] p-4 text-[#0A0A0B]">
              {snapcodeLens.snapcodeImage && !failedImages[`qr-${snapcodeLens.id}`] ? (
                <img
                  src={snapcodeLens.snapcodeImage}
                  alt={`${snapcodeLens.title} Snapcode`}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [`qr-${snapcodeLens.id}`]: true,
                    }))
                  }
                  className="h-full w-full rounded-2xl object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2">
                  <QrCode className="h-24 w-24 stroke-[1.6]" />
                  <span className="font-display text-xs font-extrabold uppercase tracking-wider">
                    Snapcode Preview
                  </span>
                </div>
              )}
            </div>

            <h3
              id="snapcode-modal-title"
              className="mt-5 font-display text-xl font-bold text-white"
            >
              {snapcodeLens.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Point your Snapchat camera at the Snapcode or launch directly on mobile.
            </p>

            {snapcodeLens.snapchatUrl ? (
              <a
                href={snapcodeLens.snapchatUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFC00] px-5 py-3 text-xs font-bold text-[#0A0A0B] hover:bg-yellow-300"
              >
                <span>Launch on Snapchat</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-xs text-zinc-400">
                Currently in <span className="text-cyan-300 font-semibold">{snapcodeLens.status}</span> — public Snapchat URL will appear on publish.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Playable Web Lens Mobile Viewport Modal */}
      {activeGameLens && activeGameLens.playableEmbedPath && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-player-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-lg"
          onClick={() => setActiveGameLens(null)}
        >
          <div
            className="relative flex max-h-[94dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-[32px] border border-white/15 bg-[#141416] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#FFFC00] uppercase">
                  Web Lens Live Viewport
                </p>
                <h3
                  id="game-player-title"
                  className="font-display text-sm font-bold text-white"
                >
                  {activeGameLens.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIframeKey((k) => k + 1)}
                  aria-label="Restart game"
                  title="Restart game"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGameLens(null)}
                  aria-label="Close game player"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative aspect-[9/16] w-full max-h-[74dvh] bg-[#0A0A0B]">
              <iframe
                key={iframeKey}
                src={activeGameLens.playableEmbedPath}
                title={`${activeGameLens.title} Playable Web Lens`}
                className="h-full w-full border-0"
                allow="autoplay"
              />
            </div>

            {activeGameLens.snapchatUrl && (
              <div className="border-t border-white/10 p-3">
                <a
                  href={activeGameLens.snapchatUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFC00] px-4 py-2.5 text-xs font-bold text-[#0A0A0B] hover:bg-yellow-300"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Play on Snapchat (Leaderboard)</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
