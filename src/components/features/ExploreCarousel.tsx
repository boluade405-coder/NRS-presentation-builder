import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import exploreCard2 from '@/assets/explore-card-2.jpg';
import exploreCard3 from '@/assets/explore-card-3.jpg';

const CAROUSEL = [
  { tag: "What's new", title: 'Google Gemini Omni:\nEdit with your words', cta: 'Try it now', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&h=500&fit=crop&q=80' },
  { tag: "What's new", title: 'Unlimited: GPT-5 Nano\nSlide Builder', cta: 'Create slides', img: exploreCard3 },
  { tag: 'Featured', title: 'AI Narration:\nVoice your deck', cta: 'Add narration', img: exploreCard2 },
  { tag: 'Trending', title: 'Pitch Deck Templates\nby Top Creators', cta: 'Browse templates', img: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=900&h=500&fit=crop&q=80' },
  { tag: "Editor's Pick", title: 'Video Slide Integration\nNow Live', cta: 'Try video slides', img: 'https://images.unsplash.com/photo-1536240478700-b869ad10e128?w=900&h=500&fit=crop&q=80' },
];

interface CarouselItem {
  tag: string;
  title: string;
  cta: string;
  img: string | { src: string };
}

export default function ExploreCarousel({
  lightSurface = false,
  compact = false,
  items = CAROUSEL,
  onPreview,
}: {
  lightSurface?: boolean;
  compact?: boolean;
  items?: CarouselItem[];
  onPreview?: (item: CarouselItem) => void;
}) {
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const scrollAnimationRef = useRef<number | null>(null);
  const targetScrollRef = useRef(0);
  const scrollEndTimerRef = useRef<number | null>(null);
  const visible = compact ? 2.7 : 2.3;
  const max = Math.max(0, items.length - Math.floor(visible));
  const controlColors = lightSurface
    ? 'border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40'
    : 'border-white/15 text-white/60 hover:bg-white/10 disabled:opacity-25';

  const getCardStep = () => {
    const cards = viewportRef.current?.querySelectorAll<HTMLElement>('[data-carousel-card]');
    if (!cards?.length) return 0;
    if (cards.length === 1) return cards[0].getBoundingClientRect().width;
    return cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  };

  const animateToTarget = useCallback((viewport: HTMLDivElement) => {
    if (scrollAnimationRef.current !== null) return;

    const animate = () => {
      const remaining = targetScrollRef.current - viewport.scrollLeft;
      if (Math.abs(remaining) < 1) {
        viewport.scrollLeft = targetScrollRef.current;
        scrollAnimationRef.current = null;
        return;
      }

      viewport.scrollLeft += Math.sign(remaining) * Math.max(1, Math.abs(remaining) * 0.16);
      scrollAnimationRef.current = requestAnimationFrame(animate);
    };

    scrollAnimationRef.current = requestAnimationFrame(animate);
  }, []);

  const scrollToIndex = (index: number) => {
    const viewport = viewportRef.current;
    const step = getCardStep();
    if (!viewport || !step) return;

    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    targetScrollRef.current = Math.min(index * step, maxScroll);
    animateToTarget(viewport);
  };

  const handleScroll = () => {
    const viewport = viewportRef.current;
    const step = getCardStep();
    if (!viewport || !step) return;

    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const nextIndex = viewport.scrollLeft >= maxScroll - 1
      ? max
      : Math.min(max, Math.round(viewport.scrollLeft / step));
    setIdx(current => current === nextIndex ? current : nextIndex);
    setIsScrolling(true);
    if (scrollEndTimerRef.current !== null) window.clearTimeout(scrollEndTimerRef.current);
    scrollEndTimerRef.current = window.setTimeout(() => {
      setIsScrolling(false);
      scrollEndTimerRef.current = null;
    }, 500);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (event: WheelEvent) => {
      const delta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
      if (!delta) return;

      event.preventDefault();
      if (scrollAnimationRef.current === null) targetScrollRef.current = viewport.scrollLeft;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      targetScrollRef.current = Math.max(0, Math.min(maxScroll, targetScrollRef.current + delta * 0.7));
      animateToTarget(viewport);
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      if (scrollAnimationRef.current !== null) cancelAnimationFrame(scrollAnimationRef.current);
      scrollAnimationRef.current = null;
      if (scrollEndTimerRef.current !== null) window.clearTimeout(scrollEndTimerRef.current);
    };
  }, [animateToTarget]);

  return (
    <div className="relative mb-3">
      <div
        ref={viewportRef}
        className="overflow-x-auto overflow-y-hidden scrollbar-hide"
        onScroll={handleScroll}
      >
        <div className="flex gap-3">
          {items.map((item, i) => (
            <div
              key={i}
              data-carousel-card
              className="shrink-0 relative rounded-2xl overflow-hidden cursor-pointer group"
              style={{ width: `calc(${100 / visible}% - 8px)` }}
              onClick={() => onPreview ? onPreview(item) : navigate('/editor')}
            >
              <img src={typeof item.img === 'string' ? item.img : item.img.src} alt={item.title}
                className={`w-full ${compact ? 'h-40' : 'h-60'} object-cover group-hover:scale-105 transition-transform duration-500`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="text-xs font-medium bg-white/15 backdrop-blur-sm text-white px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Sparkles size={9} /> {item.tag}
                </span>
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <p className={`text-white font-bold ${compact ? 'text-lg' : 'text-xl'} leading-snug mb-3 whitespace-pre-line`} style={{ fontFamily: 'Manrope, sans-serif' }}>{item.title}</p>
                <button className={`bg-white text-gray-900 text-sm font-semibold ${compact ? 'px-3 py-1' : 'px-4 py-1.5'} rounded-full hover:bg-gray-100 transition-colors`}>{item.cta}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        aria-hidden={!isScrolling}
        className={`flex items-center justify-center gap-1.5 mt-4 transition-opacity duration-200 ${
          isScrolling ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {Array.from({ length: max + 1 }, (_, i) => (
          <button key={i} onClick={() => scrollToIndex(i)} tabIndex={isScrolling ? 0 : -1}
            className={`rounded-full transition-all ${i === idx
              ? `w-6 h-2 ${lightSurface ? 'bg-[#B91C1C]' : 'bg-white/80'}`
              : `w-2 h-2 ${lightSurface ? 'bg-gray-300 hover:bg-gray-400' : 'bg-white/25 hover:bg-white/45'}`}`} />
        ))}
      </div>
      <button onClick={() => scrollToIndex(Math.max(0, idx - 1))} disabled={idx === 0}
        className={`absolute right-11 border rounded-lg flex items-center justify-center transition-all w-8 h-8 ${controlColors}`}
        style={{ bottom: '-44px' }}>
        <ChevronLeft size={16} />
      </button>
      <button onClick={() => scrollToIndex(Math.min(max, idx + 1))} disabled={idx >= max}
        className={`absolute right-1 border rounded-lg flex items-center justify-center transition-all w-8 h-8 ${controlColors}`}
        style={{ bottom: '-44px' }}>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
