import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Camera,
  ExternalLink,
  Video,
  X,
} from 'lucide-react';
import {
  getCategoryIcon,
  getYouTubeEmbedUrl,
  sortLenses,
  type CategoryMeta,
  type LensItem,
  type SortOrder,
} from '../data/data';

interface HomeCategorySectionProps {
  meta: CategoryMeta;
  items: LensItem[];
}

export default function HomeCategorySection({ meta, items }: HomeCategorySectionProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
  const [videoLens, setVideoLens] = useState<LensItem | null>(null);

  const sortedItems = useMemo(() => sortLenses(items, sortOrder), [items, sortOrder]);
  const videoEmbedUrl = getYouTubeEmbedUrl(videoLens?.videoLink);

  return (
    <section aria-labelledby={`heading-${meta.id}`} className="relative">
      <div
        data-parallax="18"
        className={`pointer-events-none absolute -top-12 -left-10 h-56 w-56 rounded-full bg-gradient-to-br ${meta.gradient} blur-3xl`}
        aria-hidden="true"
      />

      <div
        data-reveal
        className="relative flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p className="text-xs font-bold tracking-widest text-[#FFFC00] uppercase">
            {meta.eyebrow}
          </p>
          <h2
            id={`heading-${meta.id}`}
            className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            {meta.label}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            {meta.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#141416] p-1">
            <span className="pl-2 pr-1 text-zinc-400">
              <ArrowUpDown className="h-3.5 w-3.5" />
            </span>
            {(['latest', 'oldest'] as const).map((ord) => (
              <button
                key={ord}
                type="button"
                onClick={() => setSortOrder(ord)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize transition-colors cursor-pointer ${
                  sortOrder === ord
                    ? 'bg-[#FFFC00] text-[#0A0A0B]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {ord}
              </button>
            ))}
          </div>

          <a
            href={meta.href}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-[#141416] px-5 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:border-[#FFFC00] hover:bg-[#FFFC00] hover:text-[#0A0A0B]"
          >
            <span>See More</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="relative mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sortedItems.map((item) => {
          const hasVideo = Boolean(getYouTubeEmbedUrl(item.videoLink));
          return (
            <article
              key={item.id}
              data-reveal
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#141416] p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#FFFC00]/40"
            >
              <div>
                <div
                  className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${meta.gradient} border border-white/10`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-black/50 backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
                    {getCategoryIcon(meta.id, 'h-6 w-6')}
                  </div>

                  <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-zinc-200 uppercase backdrop-blur-md">
                    {item.status}
                  </span>

                  {item.isPlayableWebGame && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#FFFC00] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#0A0A0B] uppercase">
                      Playable Web Game
                    </span>
                  )}

                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => setVideoLens(item)}
                      className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md hover:border-[#FFFC00] hover:text-[#FFFC00] cursor-pointer"
                    >
                      <Video className="h-3 w-3" />
                      <span>Demo</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-[#FFFC00]" />
                  <span>
                    {item.day}, {item.date}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-xl font-bold text-white transition-colors group-hover:text-[#FFFC00]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.shortDescription}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={`/try?lens=${encodeURIComponent(item.slug)}`}
                  data-cursor="try"
                  data-lens-slug={item.slug}
                  data-track-name={`home_try_${item.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFFC00] px-4 py-2.5 text-xs font-bold text-[#0A0A0B] transition-transform duration-300 hover:scale-[1.02]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Try Live</span>
                </a>

                {item.isPlayableWebGame ? (
                  <a
                    href={meta.href}
                    data-cursor="play"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:border-[#FFFC00]/50 hover:text-[#FFFC00]"
                  >
                    <span>Play</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : item.snapchatUrl ? (
                  <a
                    href={item.snapchatUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:border-[#FFFC00]/50 hover:text-[#FFFC00]"
                  >
                    <span>Snapchat</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {videoLens && videoEmbedUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg"
          onClick={() => setVideoLens(null)}
        >
          <div
            className="relative w-full max-w-[380px] overflow-hidden rounded-[32px] border border-white/15 bg-[#141416]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="font-display text-sm font-bold text-white">
                {videoLens.title}
              </span>
              <button
                type="button"
                onClick={() => setVideoLens(null)}
                aria-label="Close video"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-[9/16] w-full bg-black">
              <iframe
                src={videoEmbedUrl}
                title={videoLens.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
