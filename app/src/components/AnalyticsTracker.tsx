import { useEffect } from 'react';
import { trackButtonClick, trackEvent } from '../lib/analytics';

export default function AnalyticsTracker() {
  useEffect(() => {
    // 1. Global button & interactive CTA click tracker across all pages
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const clickable = target?.closest<HTMLElement>(
        'button, a, [data-track-name]'
      );
      if (!clickable) return;

      const customName = clickable.dataset.trackName;
      const ariaLabel = clickable.getAttribute('aria-label');
      const textLabel = clickable.textContent?.replace(/\s+/g, ' ').trim();
      const label = customName || ariaLabel || textLabel || clickable.tagName;
      const href =
        clickable instanceof HTMLAnchorElement ? clickable.getAttribute('href') || '' : '';

      trackButtonClick(label, {
        element_type: clickable.tagName.toLowerCase(),
        target_href: href || undefined,
        lens_slug: clickable.dataset.lensSlug || undefined,
        track_category: clickable.dataset.trackCategory || 'ui_interaction',
      });
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });

    // 2. Blog-specific telemetry: per-post views, full scroll views, and average reading time
    const blogEl = document.querySelector<HTMLElement>('[data-blog-article]');
    let cleanUpBlog: (() => void) | undefined;

    if (blogEl) {
      const blogSlug = blogEl.dataset.blogSlug || window.location.pathname;
      const blogTitle = blogEl.dataset.blogTitle || document.title;
      const blogCategory = blogEl.dataset.blogCategory || 'Blog';

      trackEvent('blog_view', {
        blog_slug: blogSlug,
        blog_title: blogTitle,
        blog_category: blogCategory,
      });

      const startedAt = performance.now();
      let accumulatedMs = 0;
      let visibleStart = document.hidden ? null : startedAt;
      let sentFullView = false;
      const firedDepths = new Set<number>();

      const flushReadingTime = () => {
        if (visibleStart !== null) {
          accumulatedMs += performance.now() - visibleStart;
          visibleStart = null;
        }
        const readSeconds = Math.max(1, Math.round(accumulatedMs / 1000));
        trackEvent('blog_read_duration', {
          blog_slug: blogSlug,
          blog_title: blogTitle,
          blog_category: blogCategory,
          read_seconds: readSeconds,
          engagement_time_msec: Math.round(accumulatedMs),
          full_view_completed: sentFullView,
        });
      };

      const onScroll = () => {
        const rect = blogEl.getBoundingClientRect();
        const totalHeight = Math.max(1, blogEl.scrollHeight);
        const viewedPx = Math.min(totalHeight, window.innerHeight - rect.top);
        const pct = Math.max(0, Math.min(100, Math.round((viewedPx / totalHeight) * 100)));

        for (const milestone of [25, 50, 75, 90]) {
          if (pct >= milestone && !firedDepths.has(milestone)) {
            firedDepths.add(milestone);
            trackEvent('blog_scroll_milestone', {
              blog_slug: blogSlug,
              blog_title: blogTitle,
              percent_scrolled: milestone,
            });
          }
        }

        if (pct >= 90 && !sentFullView) {
          sentFullView = true;
          trackEvent('blog_full_view', {
            blog_slug: blogSlug,
            blog_title: blogTitle,
            blog_category: blogCategory,
          });
        }
      };

      const onVisibilityChange = () => {
        if (document.hidden) {
          flushReadingTime();
        } else {
          visibleStart = performance.now();
        }
      };

      const onPageHide = () => {
        flushReadingTime();
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('pagehide', onPageHide);
      onScroll();

      cleanUpBlog = () => {
        window.removeEventListener('scroll', onScroll);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', onPageHide);
      };
    }

    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
      cleanUpBlog?.();
    };
  }, []);

  return null;
}
