// IAB viewable display impression: half of the banner on screen for a second without a break; the launcher counts the same way
const VISIBLE_SHARE = 0.5;
const VIEWABLE_MS = 1000;

interface BannerViewHandlers {
  onView: () => void;
  onViewable: () => void;
}

// Each handler runs at most once; returns the stop function
export function watchBannerView(
  element: Element,
  { onView, onViewable }: BannerViewHandlers
): () => void {
  const focusChanges = new AbortController();
  const seen: { inView: boolean; viewed: boolean; timer?: number } = {
    inView: false,
    viewed: false,
  };

  const stop = () => {
    window.clearTimeout(seen.timer);
    observer.disconnect();
    focusChanges.abort();
  };
  const update = () => {
    window.clearTimeout(seen.timer);
    if (
      seen.inView &&
      document.visibilityState === "visible" &&
      document.hasFocus()
    ) {
      seen.timer = window.setTimeout(() => {
        stop();
        onViewable();
      }, VIEWABLE_MS);
    }
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      seen.inView = entry.isIntersecting;
      if (seen.inView && !seen.viewed) {
        seen.viewed = true;
        onView();
      }
      update();
    },
    { threshold: VISIBLE_SHARE }
  );

  observer.observe(element);
  const { signal } = focusChanges;
  window.addEventListener("focus", update, { signal });
  window.addEventListener("blur", update, { signal });
  document.addEventListener("visibilitychange", update, { signal });
  return stop;
}
