import { useRef, useEffect } from 'react';
import gsap from 'gsap';

/**
 * Smooth-scrolls a container element and connects it to the GSAP ticker
 * so that all animations stay in sync with the scroll position.
 *
 * Usage:
 *   const scrollRef = useLenis();
 *   <div ref={scrollRef} className="overflow-y-auto">…</div>
 */
export function useLenis() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // CSS smooth scroll + iOS momentum
    el.style.scrollBehavior = 'smooth';
    el.style.overscrollBehavior = 'contain';
    (el.style as unknown as Record<string, string>)['-webkit-overflow-scrolling'] = 'touch';

    // Keep GSAP ticker in sync (no lag spikes)
    gsap.ticker.lagSmoothing(0);

    // Optional: drive Lenis RAF via the GSAP ticker if the library is available
    let cleanup: (() => void) | undefined;
    (async () => {
      try {
        const { default: Lenis } = await import('lenis');
        // Per-container Lenis instance (wrapper = overflow hidden, content = inner)
        // We leave overflow on the div and only use Lenis for RAF dispatch
        const lenis = new Lenis({ duration: 1.2, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        cleanup = () => { gsap.ticker.remove(tick); lenis.destroy(); };
      } catch {
        // Lenis not installed — CSS smooth scroll is the fallback, already applied above
      }
    })();

    return () => cleanup?.();
  }, []);

  return ref;
}
