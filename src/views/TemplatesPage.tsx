import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import TemplatePreviewModal, { type TemplateInfo } from '@/components/features/TemplatePreviewModal';

const featuredCategories = [
  { name: 'Minimalist', img: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=300&h=200&fit=crop&q=80', count: '120+', gradient: 'from-blue-600 to-purple-600', desc: 'Clean, distraction-free layouts that let your content shine.' },
  { name: 'Business', img: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=300&h=200&fit=crop&q=80', count: '95+', gradient: 'from-emerald-600 to-blue-600', desc: 'Professional corporate slides trusted by Fortune 500 teams.' },
  { name: 'Creative', img: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=300&h=200&fit=crop&q=80', count: '80+', gradient: 'from-purple-600 to-rose-600', desc: 'Bold and artistic templates for standout presentations.' },
  { name: 'Bold', img: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=300&h=200&fit=crop&q=80', count: '60+', gradient: 'from-amber-600 to-rose-600', desc: 'High-contrast, statement-making designs with visual impact.' },
];

const allCategories = [
  { name: 'Corporate', img: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-blue-600', desc: 'Executive-level boardroom presentation decks.' },
  { name: 'Data & Charts', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-emerald-600', desc: 'Beautifully rendered data-driven slide layouts.' },
  { name: 'Academic', img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-purple-600', desc: 'Research paper and thesis presentation formats.' },
  { name: 'Pitch Deck', img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-rose-600', desc: 'Investor-ready pitch deck flows for startups.' },
  { name: 'Product Launch', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-amber-600', desc: 'Go-to-market and product reveal presentations.' },
  { name: 'Marketing', img: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-blue-600', desc: 'Campaign briefs and marketing strategy decks.' },
  { name: 'Educational', img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-emerald-600', desc: 'Lecture slides and e-learning content formats.' },
  { name: 'Portfolio', img: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=300&h=200&fit=crop', label: 'Templates', gradient: 'from-purple-600', desc: 'Showcase your work with elegance and clarity.' },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateInfo | null>(null);

  const openModal = (name: string, category: string, description: string, gradient: string) => {
    setSelectedTemplate({ name, category, description, gradient, slides: Math.floor(Math.random() * 8) + 8 });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-white shrink-0">
        <div />
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            <Share2 size={15} className="text-gray-600" />
          </button>
          <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">A</button>
        </div>
      </div>

      {/* Scrollable */}
      <div className="flex-1 overflow-y-auto main-content bg-white">
        {/* Hero area */}
        <div className="relative flex items-center justify-center min-h-56 overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-72 overflow-hidden">
            <div className="grid grid-cols-2 gap-1 h-full p-1 opacity-90">
              {['https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=200&h=150&fit=crop',
              ].map((src, i) => (
                <img key={i} src={src} alt="" className="w-full h-full object-cover rounded-lg" />
              ))}
            </div>
          </div>
          <div className="text-center z-10 px-80 py-10">
            <nav className="flex items-center justify-center gap-2 text-sm text-gray-400 mb-4">
              <span className="cursor-pointer hover:text-gray-600 transition-colors" onClick={() => navigate('/')}>Home</span>
              <span>/</span>
              <span className="text-gray-900 font-semibold">Templates</span>
            </nav>
            <h1 className="text-3xl font-bold text-gray-900 leading-snug mb-3 text-balance" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Presentation templates<br />made for creators
            </h1>
            <p className="text-gray-500 text-base leading-relaxed max-w-md mx-auto">
              Your all-in-one library of slides, themes, layouts, animations, and more.
            </p>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-72 overflow-hidden">
            <div className="grid grid-cols-2 gap-1 h-full p-1 opacity-90">
              {['https://images.unsplash.com/photo-1556761175-b413da4baf72?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=200&h=150&fit=crop',
                'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=200&h=150&fit=crop',
              ].map((src, i) => (
                <img key={i} src={src} alt="" className="w-full h-full object-cover rounded-lg" />
              ))}
            </div>
          </div>
        </div>

        {/* Featured Categories */}
        <div className="px-7 pb-8 border-t border-gray-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
            {featuredCategories.map((cat, i) => (
              <button
                key={cat.name}
                onClick={() => openModal(cat.name, 'Templates', cat.desc, cat.gradient)}
                className="animate-card flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all group text-left border border-gray-100 hover:shadow-md"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>{cat.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{cat.count} templates</p>
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {allCategories.map((cat, i) => (
              <button
                key={cat.name}
                onClick={() => openModal(cat.name, cat.label, cat.desc, cat.gradient)}
                className="animate-card flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all group text-left border border-gray-100 hover:shadow-md"
                style={{ animationDelay: `${(i + 4) * 0.05}s` }}
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{cat.label}</p>
                  <p className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>{cat.name}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onUse={() => { navigate('/editor'); setSelectedTemplate(null); }}
        />
      )}
    </div>
  );
}
