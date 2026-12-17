import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './App.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// ─── GSAP Setup ──────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// Run ticker at display refresh rate with no lag smoothing
// so Lenis and GSAP animations stay perfectly synchronized.
gsap.ticker.lagSmoothing(0);

// ─── Lenis Initialization (window-level) ─────────────────
// Connects Lenis smooth scroll RAF to the GSAP ticker so all
// scroll-driven animations are in lock-step with Lenis easing.
(async () => {
  try {
    const { default: Lenis } = await import('lenis');
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
      smoothWheel: true,
    });

    // Sync Lenis RAF with GSAP ticker for synchronized animations
    gsap.ticker.add((time) => lenis.raf(time * 1000));

    // Keep ScrollTrigger updated on every Lenis scroll event
    lenis.on('scroll', ScrollTrigger.update);

    // Expose for debugging
    (window as unknown as Record<string, unknown>).__lenis = lenis;
  } catch {
    // Lenis package not installed — CSS smooth scroll handles it
  }
})();

// ─── Lenis CSS class hooks ────────────────────────────────
document.documentElement.classList.add('lenis', 'lenis-smooth');

// ─── Render ───────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
