export const GA_MEASUREMENT_ID = 'G-K9K7LBP3XN';
export const GTM_CONTAINER_ID = 'GTM-TDCFSS9D';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(eventName: string, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;

  const payload: AnalyticsParams = {
    page_path: window.location.pathname,
    page_title: document.title,
    ...params,
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, payload);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...payload });
  }
}

export function trackButtonClick(
  buttonLabel: string,
  extra: AnalyticsParams = {}
): void {
  trackEvent('button_click', {
    button_label: buttonLabel.slice(0, 100),
    ...extra,
  });
}
