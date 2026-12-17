import { useState, useRef, useEffect } from 'react';
import { Search, X, TrendingUp, Clock, Presentation, Sparkles, Video, Music, Palette, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';

const suggestions = [
  'startup pitch deck', 'dark mode presentation', 'annual report template',
  'product launch slides', 'sales deck', 'infographic slides', 'team introduction',
];

const categories = [
  { icon: Presentation, label: 'Tax Related Feature', color: '#7c3aed', bg: '#ede9fe' },
  { icon: Sparkles, label: 'Tax Related Feature', color: '#2563eb', bg: '#dbeafe' },
  { icon: Video, label: 'Tax Related Feature', color: '#16a34a', bg: '#dcfce7' },
  { icon: Music, label: 'Tax Related Feature', color: '#0284c7', bg: '#e0f2fe' },
  { icon: Palette, label: 'Tax Related Feature', color: '#B91C1C', bg: '#FEE2E2' },
  { icon: Box, label: 'Tax Related Feature', color: '#ea580c', bg: '#ffedd5' },
];

const trending = [
  { title: 'Startup pitch deck with AI', views: '12k', img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=300&h=180&fit=crop' },
  { title: 'Dark minimal slide theme', views: '9.4k', img: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=300&h=180&fit=crop' },
  { title: 'Sales deck template', views: '7.1k', img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=300&h=180&fit=crop' },
  { title: 'Data visualization slides', views: '6.8k', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=180&fit=crop' },
  { title: 'Product launch presentation', views: '5.5k', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=180&fit=crop' },
  { title: 'Annual report template', views: '4.9k', img: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=300&h=180&fit=crop' },
];

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50);
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.search-anim', {
        opacity: 0, y: 18, duration: 0.45, stagger: 0.07, ease: 'power2.out',
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="flex flex-col h-full bg-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      {/* Search bar header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 shrink-0 bg-white">
        <div
          className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-all duration-200 ${
            focused ? 'border-gray-400 ring-2 ring-gray-100 bg-white' : 'border-gray-200 bg-gray-50'
          }`}
        >
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search presentations, templates, tools…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X size={14} />
            </button>
          )}
          <kbd className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono hidden sm:block">ESC</kbd>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium whitespace-nowrap"
        >
          Cancel
        </button>
      </div>

      {/* Scrollable content */}
      <div ref={containerRef} className="flex-1 overflow-y-auto main-content px-6 py-6 space-y-7">
        {/* Browse by type */}
        <div className="search-anim">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Browse by type</p>
          <div className="flex flex-wrap gap-2">
            {categories.map(({ icon: Icon, label, color, bg }, i) => (
              <button
                key={`${label}-${i}`}
                onClick={() => navigate('/tools')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-transparent hover:shadow-sm transition-all group"
                style={{ background: bg }}
              >
                <Icon size={14} style={{ color }} strokeWidth={2} />
                <span className="text-sm font-medium" style={{ color }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent searches */}
        <div className="search-anim">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Recent searches</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map(s => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-sm text-gray-600 hover:bg-gray-200 transition-colors"
              >
                <Clock size={11} className="text-gray-400" />
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Trending */}
        <div className="search-anim">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <TrendingUp size={11} /> Trending now
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {trending.map((item, i) => (
              <button
                key={i}
                onClick={() => navigate('/templates')}
                className="text-left group"
              >
                <div className="rounded-xl overflow-hidden mb-2 relative">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute bottom-2 right-2 bg-white/90 text-gray-700 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                    {item.views} views
                  </div>
                </div>
                <p className="text-sm font-semibold text-gray-800 group-hover:text-gray-900 leading-snug transition-colors" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {item.title}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
