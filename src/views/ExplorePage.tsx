import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Share2, Zap, ImageIcon, ArrowRight } from 'lucide-react';
import ExploreCarousel from '@/components/features/ExploreCarousel';
import gsap from 'gsap';

const TABS = ['For you', 'Use Cases', 'Inspiration', 'Originals'] as const;
type Tab = typeof TABS[number];

/* ─── Use Cases ─────────────────────────────────── */
const UC_CATS = ['All', 'Branding', 'Social media', 'Advertising', 'Creative production', 'Filmmaking', 'Motion control', 'Effects', 'Viral'];

const USE_CASES = [
  { title: 'Multilingual slide dubbing', tag: 'Flow', cat: ['All', 'Advertising'], img: 'https://images.unsplash.com/photo-1590612403820-9c1f1e6c6e19?w=380&h=240&fit=crop' },
  { title: 'UI overlay animator', tag: 'Flow', cat: ['All', 'Motion control', 'Effects'], img: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=380&h=240&fit=crop' },
  { title: 'Stationery brand identity', tag: 'Template', cat: ['All', 'Branding'], img: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=380&h=240&fit=crop' },
  { title: 'Branded campaign film', tag: 'Flow', cat: ['All', 'Creative production', 'Filmmaking'], img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=380&h=240&fit=crop' },
  { title: 'Looks in one take', tag: 'Flow', cat: ['All', 'Filmmaking'], img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=380&h=240&fit=crop' },
  { title: 'Social media ad', tag: 'Template', cat: ['All', 'Social media', 'Advertising'], img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=380&h=240&fit=crop' },
  { title: 'Viral short deck', tag: 'Flow', cat: ['All', 'Viral', 'Social media'], img: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=380&h=240&fit=crop' },
  { title: 'Product hero shot', tag: 'Template', cat: ['All', 'Creative production', 'Branding'], img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=380&h=240&fit=crop' },
  { title: 'Motion title card', tag: 'Flow', cat: ['All', 'Effects', 'Motion control'], img: 'https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=380&h=240&fit=crop' },
];

/* ─── Inspiration ───────────────────────────────── */
const INSP_CATS = ['Community', 'Portrait', 'Product', 'Nature', 'Architecture', 'Beauty & Fashion', 'Slow Motion'];

const INSP_IMGS = [
  { url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&h=800&fit=crop', h: 'tall' },
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&h=400&fit=crop', h: 'short' },
  { url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600&h=400&fit=crop', h: 'short' },
  { url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&h=800&fit=crop', h: 'tall' },
  { url: 'https://images.unsplash.com/photo-1554080353-a576cf803bda?w=600&h=500&fit=crop', h: 'mid' },
  { url: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?w=600&h=500&fit=crop', h: 'mid' },
  { url: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=600&h=700&fit=crop', h: 'tall' },
  { url: 'https://images.unsplash.com/photo-1488716820095-cbe80883c496?w=600&h=400&fit=crop', h: 'short' },
];

/* ─── Originals ─────────────────────────────────── */
const EPISODES = [
  { num: '01', title: 'The Opening Hook', duration: '1:33', img: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=400&h=250&fit=crop' },
  { num: '02', title: 'The Core Problem', duration: '5:18', img: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=250&fit=crop' },
  { num: '03', title: 'The Solution', duration: '12:50', img: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=400&h=250&fit=crop' },
  { num: '04', title: 'The Data Story', duration: '9:58', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop' },
  { num: '05', title: 'The Close', duration: '14:57', img: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=400&h=250&fit=crop' },
];

/* ─── SUB-COMPONENTS ─────────────────────────────── */
function ForYouTab({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div className="px-7 py-6">
      <ExploreCarousel lightSurface />

      {/* Use Cases Section */}
      <div className="mt-14">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Use Cases</h2>
          <button className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
            Browse all <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {USE_CASES.slice(0, 6).map((uc, i) => (
            <div key={i} className="rounded-xl overflow-hidden cursor-pointer group relative" onClick={() => navigate('/editor')}>
              <img src={uc.img} alt={uc.title} className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute top-2 left-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${uc.tag === 'Flow' ? 'bg-[#B91C1C] text-white' : 'bg-white/20 text-white'}`}>
                  {uc.tag === 'Flow' ? <Zap size={8} fill="white" /> : <ImageIcon size={8} />} {uc.tag}
                </span>
              </div>
              <div className="absolute bottom-2 left-3">
                <p className="text-white text-sm font-semibold leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>{uc.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UseCasesTab({ navigate }: { navigate: (p: string) => void }) {
  const [cat, setCat] = useState('All');
  const filtered = USE_CASES.filter(u => u.cat.includes(cat));

  return (
    <div className="px-7 py-6">
      {/* Category Filter */}
      <div className="flex items-center gap-1.5 mb-6 flex-wrap">
        {UC_CATS.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
              cat === c ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200'
            }`}>
            {c}
          </button>
        ))}
        <button className="ml-auto text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors">All ▾</button>
      </div>

      {/* Split Cards Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map((uc, i) => (
          <div key={i} className="rounded-2xl border border-gray-200 overflow-hidden flex group cursor-pointer hover:border-gray-300 transition-all bg-white"
            style={{ animationDelay: `${i * 0.04}s` }}
            onClick={() => navigate('/editor')}>
            {/* Left text */}
            <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
              <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full w-fit mb-3 ${
                uc.tag === 'Flow' ? 'bg-[#B91C1C]/10 text-[#B91C1C]' : 'bg-gray-100 text-gray-600'
              }`}>
                {uc.tag === 'Flow' ? <Zap size={8} fill="#B91C1C" /> : <ImageIcon size={8} />} {uc.tag}
              </span>
              <h3 className="text-lg font-bold text-gray-900 leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>{uc.title}</h3>
            </div>
            {/* Right image */}
            <div className="w-36 shrink-0 overflow-hidden">
              <img src={uc.img} alt={uc.title} className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-400" loading="lazy" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InspirationTab() {
  const [cat, setCat] = useState('Community');

  return (
    <div className="px-7 py-6">
      {/* Category Filter */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-1.5 flex-wrap">
          {INSP_CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                cat === c ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200'
              }`}>
              {c}
            </button>
          ))}
        </div>
        <button className="text-sm text-gray-600 hover:text-gray-900 transition-colors ml-4 whitespace-nowrap">My profile</button>
      </div>

      {/* Masonry Grid */}
      <div className="columns-2 gap-3">
        {INSP_IMGS.map((img, i) => (
          <div key={i} className="mb-3 break-inside-avoid rounded-xl overflow-hidden cursor-pointer group relative">
            <img
              src={img.url}
              alt={`Inspiration ${i + 1}`}
              className="w-full object-cover group-hover:scale-105 transition-transform duration-400"
              style={{ height: img.h === 'tall' ? 320 : img.h === 'mid' ? 220 : 160 }}
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </div>
        ))}
      </div>
    </div>
  );
}

function OriginalsTab({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div>
      {/* Full-bleed hero */}
      <div className="relative h-72 overflow-hidden cursor-pointer group" onClick={() => navigate('/editor')}>
        <img
          src="https://images.unsplash.com/photo-1536240478700-b869ad10e128?w=1400&h=600&fit=crop&q=80"
          alt="Originals hero"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-10">
          <p className="text-sm font-semibold text-white mb-3">
            <span className="font-bold">NRS AI</span> <span className="text-white/50">Originals</span>
          </p>
          <h2 className="text-4xl font-black text-white leading-tight max-w-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Series, shorts, and films<br />Made with <span className="text-[#B91C1C]">AI</span>
          </h2>
        </div>
      </div>

      {/* Episode Strip */}
      <div className="px-7 py-7">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>From The Art of AI Presenting</h3>
          <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors">
            Watch full series <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide">
          {EPISODES.map((ep, i) => (
            <div key={i} className="shrink-0 w-52 cursor-pointer group" onClick={() => navigate('/editor')}>
              <div className="relative rounded-xl overflow-hidden mb-2.5">
                <img src={ep.img} alt={ep.title}
                  className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <span className="absolute bottom-2 right-2 text-white text-[11px] font-medium bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded">
                  {ep.duration}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 uppercase tracking-widest mb-1">Episode {ep.num}</p>
              <p className="text-sm font-semibold text-gray-900 leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>{ep.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Banner */}
      <div className="mx-7 mb-7 rounded-2xl overflow-hidden relative">
        <img
          src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=400&fit=crop&q=80"
          alt="Create your own series"
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-10 max-w-lg">
          <p className="text-sm font-semibold text-white mb-3">
            <span className="font-bold">NRS AI</span> <span className="text-white/50">Originals</span>
          </p>
          <h3 className="text-3xl font-black text-white leading-tight mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Create your own<br /><span className="text-[#B91C1C]">series.</span>
          </h3>
          <p className="text-white/55 text-sm mb-5 leading-relaxed">
            The next Original could be yours. Take your presentation vision as far as it can go. Series, decks, and pitches on one platform.
          </p>
          <button
            onClick={e => { e.stopPropagation(); }}
            className="bg-white text-gray-900 font-semibold text-sm px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors w-fit"
          >
            Start now
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────── */
export default function ExplorePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('For you');
  const [_prevTab, setPrevTab] = useState<Tab | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!headerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.tab-anim', { opacity: 0, y: -8, duration: 0.4, stagger: 0.06, ease: 'power2.out' });
    }, headerRef);
    return () => ctx.revert();
  }, []);

  const switchTab = (tab: Tab) => {
    if (tab === activeTab) return;
    const el = contentRef.current;
    if (!el) { setActiveTab(tab); return; }
    gsap.to(el, {
      opacity: 0, y: 8, duration: 0.16, ease: 'power2.in',
      onComplete: () => {
        setPrevTab(activeTab);
        setActiveTab(tab);
        el.scrollTop = 0;
        gsap.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' });
      },
    });
  };

  const subtitle: Record<Tab, string> = {
    'For you': "Templates, flows, and work from creatives who don't settle.",
    'Use Cases': 'Flows and templates curated by category. Find the right starting point and ship.',
    'Inspiration': 'Discover community creations and curated collections to spark your next project.',
    'Originals': 'Series, shorts, and films made with NRS AI. Co-produced with leading creators.',
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>

      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 shrink-0 bg-white">
        <nav className="flex items-center gap-2 text-sm">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700 transition-colors">Explore</button>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-gray-900 font-medium">{activeTab}</span>
        </nav>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
            <Share2 size={15} className="text-gray-600" />
          </button>
          <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">A</button>
        </div>
      </div>

      {/* Tab Header */}
      <div ref={headerRef} className="px-7 pt-6 pb-0 shrink-0 bg-white">
        <div className="flex items-end gap-1 border-b border-gray-200 pb-0">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => switchTab(tab)}
              className={`tab-anim pb-3 px-2 text-xl font-bold transition-all relative whitespace-nowrap ${
                activeTab === tab ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700'
              }`}
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#B91C1C] rounded-t-full" />
              )}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-3 mb-1">{subtitle[activeTab]}</p>
      </div>

      {/* Tab Content */}
      <div ref={contentRef} className="flex-1 overflow-y-auto main-content bg-white">
        {activeTab === 'For you'     && <ForYouTab navigate={navigate} />}
        {activeTab === 'Use Cases'   && <UseCasesTab navigate={navigate} />}
        {activeTab === 'Inspiration' && <InspirationTab />}
        {activeTab === 'Originals'   && <OriginalsTab navigate={navigate} />}
      </div>
    </div>
  );
}
