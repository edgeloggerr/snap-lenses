import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown } from 'lucide-react';

export interface BlogSummary {
  id: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  pubDateIso: string;
  pubDateLabel: string;
  tags: string[];
}

interface BlogExplorerProps {
  posts: BlogSummary[];
}

export default function BlogExplorer({ posts }: BlogExplorerProps) {
  const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => set.add(p.category));
    return ['all', ...Array.from(set)];
  }, [posts]);

  const orderedPosts = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? posts
        : posts.filter((p) => p.category === selectedCategory);
    return [...filtered].sort((a, b) => {
      const ta = new Date(a.pubDateIso).getTime();
      const tb = new Date(b.pubDateIso).getTime();
      return sortOrder === 'oldest' ? ta - tb : tb - ta;
    });
  }, [posts, selectedCategory, sortOrder]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#FFFC00] text-[#0A0A0B]'
                  : 'border border-white/10 bg-[#141416] text-zinc-300 hover:text-white'
              }`}
            >
              {cat === 'all' ? `All (${posts.length})` : cat}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#141416] p-1 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1 pl-2.5 pr-1 text-[11px] font-semibold text-zinc-400">
            <ArrowUpDown className="h-3.5 w-3.5" />
            Sort:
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
      </div>

      <div className="grid gap-6">
        {orderedPosts.map((post) => (
          <a
            key={post.id}
            href={`/blog/${post.id}`}
            data-reveal
            className="group flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-[#141416] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-[#FFFC00]/45 sm:flex-row sm:items-center"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span className="rounded-full border border-[#FFFC00]/30 bg-[#FFFC00]/10 px-3 py-0.5 font-semibold text-[#FFFC00]">
                  {post.category}
                </span>
                <span>{post.readTime}</span>
                <span>{post.pubDateLabel}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-white transition-colors group-hover:text-[#FFFC00] sm:text-3xl">
                {post.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400 sm:text-base">
                {post.description}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/15 bg-[#0A0A0B] px-5 py-2.5 text-xs font-bold text-white transition-colors group-hover:border-[#FFFC00] group-hover:bg-[#FFFC00] group-hover:text-[#0A0A0B] sm:self-center">
              <span>Read</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
