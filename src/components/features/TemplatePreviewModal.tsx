import { useState, useRef, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Bookmark, Share2, Star, Layout, Layers } from 'lucide-react';
import gsap from 'gsap';

export interface TemplateInfo {
  name: string;
  category: string;
  description: string;
  gradient: string;
  slides: number;
}

interface Props {
  template: TemplateInfo;
  onClose: () => void;
  onUse: () => void;
}

const SLIDE_LABELS = ['Title Slide', 'Content Slide', 'Data & Charts', 'Quote Slide', 'Closing Slide'];

function colorFromGradient(g: string) {
  if (g.includes('blue')) return '#2563eb';
  if (g.includes('purple')) return '#7c3aed';
  if (g.includes('emerald') || g.includes('green')) return '#059669';
  if (g.includes('rose') || g.includes('red')) return '#e11d48';
  if (g.includes('amber') || g.includes('orange')) return '#d97706';
  return '#2563eb';
}

function TitleSlide({ color }: { color: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-white" style={{ background: `linear-gradient(135deg, ${color}, #0d1310)` }}>
      <div className="w-16 h-px bg-white/30 mb-6" />
      <h1 className="text-3xl font-bold text-center mb-3 px-8" style={{ fontFamily: 'Manrope, sans-serif' }}>Your Presentation Title</h1>
      <p className="text-white/60 text-sm">Subtitle · Date · Author Name</p>
    </div>
  );
}

function ContentSlide() {
  return (
    <div className="w-full h-full flex bg-white p-7">
      <div className="flex-1 flex flex-col justify-center pr-6">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-3">Overview</p>
        <h2 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>Key Insights</h2>
        {['First key insight to share with your audience', 'Second supporting argument or data point', 'Third conclusion that drives audience action'].map((p, i) => (
          <div key={i} className="flex items-start gap-2.5 mb-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-900 shrink-0 mt-2" />
            <p className="text-sm text-gray-600 leading-relaxed">{p}</p>
          </div>
        ))}
      </div>
      <div className="w-44 shrink-0 bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl flex items-center justify-center text-xs text-gray-300">Image</div>
    </div>
  );
}

function DataSlide() {
  const bars = [65, 42, 88, 55, 73, 61];
  const colors = ['#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  return (
    <div className="w-full h-full bg-white p-7 flex flex-col">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Performance Overview</h2>
          <p className="text-xs text-gray-400 mt-0.5">Q3 2025 Results</p>
        </div>
        <div className="flex gap-3">
          {['Product A', 'Product B', 'Product C'].map((l, i) => (
            <div key={i} className="flex items-center gap-1 text-xs text-gray-500">
              <div className="w-2 h-2 rounded-sm" style={{ background: colors[i] }} /> {l}
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 flex items-end gap-2.5">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full rounded-t" style={{ height: `${h}%`, background: colors[i] }} />
            <p className="text-[10px] text-gray-400">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuoteSlide({ color }: { color: string }) {
  return (
    <div className="w-full h-full flex items-center justify-center p-10" style={{ background: color + '12' }}>
      <div className="text-center max-w-xs">
        <p className="text-6xl leading-none text-gray-200 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>"</p>
        <p className="text-base text-gray-800 leading-relaxed italic mb-5" style={{ fontFamily: 'Playfair Display, serif' }}>
          The best way to predict the future is to create it through bold, AI-driven innovation.
        </p>
        <div className="w-8 h-0.5 mx-auto mb-3" style={{ background: color }} />
        <p className="text-sm text-gray-500 font-medium">— Industry Leader</p>
      </div>
    </div>
  );
}

function ClosingSlide({ color }: { color: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-white p-10" style={{ background: `linear-gradient(135deg, #0d1310, ${color})` }}>
      <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Thank You</h2>
      <p className="text-white/60 text-sm mb-7">Questions? Let's connect and discuss further.</p>
      <div className="px-6 py-2 rounded-full border border-white/30 text-sm text-white/90">contact@company.com</div>
    </div>
  );
}

export default function TemplatePreviewModal({ template, onClose, onUse }: Props) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slideRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const color = colorFromGradient(template.gradient);

  useEffect(() => {
    if (!modalRef.current) return;
    gsap.fromTo(modalRef.current, { opacity: 0, scale: 0.96, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: 'power3.out' });
  }, []);

  const switchSlide = (idx: number) => {
    if (!slideRef.current || idx === slideIndex) return;
    gsap.to(slideRef.current, {
      opacity: 0, scale: 0.96, duration: 0.14,
      onComplete: () => {
        setSlideIndex(idx);
        gsap.fromTo(slideRef.current!, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out' });
      },
    });
  };

  const renderSlide = () => {
    switch (slideIndex) {
      case 0: return <TitleSlide color={color} />;
      case 1: return <ContentSlide />;
      case 2: return <DataSlide />;
      case 3: return <QuoteSlide color={color} />;
      case 4: return <ClosingSlide color={color} />;
      default: return <TitleSlide color={color} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl flex overflow-hidden"
        style={{ width: '90vw', maxWidth: 1000, height: '86vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Left Panel */}
        <div className="w-64 shrink-0 border-r border-gray-100 flex flex-col p-5 overflow-y-auto" style={{ fontFamily: 'DM Sans, sans-serif' }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-11 h-11 rounded-xl" style={{ background: `linear-gradient(135deg, ${color}, #0d1310)` }} />
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
              <X size={14} className="text-gray-500" />
            </button>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1.5" style={{ fontFamily: 'Manrope, sans-serif' }}>{template.name}</h2>
          <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full mb-3 self-start">
            <Layout size={9} /> {template.category}
          </span>
          <p className="text-xs text-gray-500 leading-relaxed mb-4">{template.description}</p>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1 text-xs text-gray-500"><Layers size={11} /> {template.slides} slides</div>
            <div className="flex items-center gap-1 text-xs"><Star size={11} className="text-yellow-400 fill-yellow-400" /><span className="text-gray-600">4.8</span></div>
          </div>
          <div className="flex flex-wrap gap-1 mb-5">
            {['Modern', 'Professional', 'Clean'].map(tag => (
              <span key={tag} className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
          <div className="mt-auto space-y-2">
            <button onClick={onUse} className="w-full bg-[#B91C1C] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#991B1B] transition-colors">
              Use Template →
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button className="flex items-center justify-center gap-1 text-xs text-gray-600 border border-gray-200 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                <Bookmark size={11} /> Save
              </button>
              <button className="flex items-center justify-center gap-1 text-xs text-gray-600 border border-gray-200 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                <Share2 size={11} /> Share
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 flex flex-col bg-gray-50 min-w-0">
          <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
            <div ref={slideRef} className="w-full max-w-xl aspect-video rounded-xl overflow-hidden shadow-2xl">
              {renderSlide()}
            </div>
          </div>
          {/* Controls */}
          <div className="flex items-center justify-between px-6 pb-3 shrink-0">
            <p className="text-xs text-gray-500 font-medium">{SLIDE_LABELS[slideIndex]} · {slideIndex + 1}/{SLIDE_LABELS.length}</p>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {SLIDE_LABELS.map((_, i) => (
                  <button key={i} onClick={() => switchSlide(i)} className={`rounded-full transition-all ${i === slideIndex ? 'w-5 h-2 bg-gray-800' : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'}`} />
                ))}
              </div>
              <button onClick={() => switchSlide(Math.max(0, slideIndex - 1))} disabled={slideIndex === 0} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition-all">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => switchSlide(Math.min(SLIDE_LABELS.length - 1, slideIndex + 1))} disabled={slideIndex === SLIDE_LABELS.length - 1} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition-all">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          {/* Thumbnail strip */}
          <div className="flex gap-2 px-6 pb-5 shrink-0 overflow-x-auto">
            {SLIDE_LABELS.map((label, i) => (
              <button
                key={i}
                onClick={() => switchSlide(i)}
                title={label}
                className={`shrink-0 rounded-lg border-2 transition-all flex items-center justify-center text-[10px] font-medium ${i === slideIndex ? 'border-[#B91C1C] text-[#B91C1C]' : 'border-gray-200 text-gray-400 hover:border-gray-400'}`}
                style={{ width: 76, height: 50, background: i === 0 || i === 4 ? color + '18' : i === 3 ? color + '12' : '#f9fafb' }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
