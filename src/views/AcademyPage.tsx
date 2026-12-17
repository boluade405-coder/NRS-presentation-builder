import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, ShieldCheck, Search,
  Presentation, Eye, Download
} from 'lucide-react';
import gsap from 'gsap';
import { publicPresentations } from '@/data/publicPresentations';

const departments = ['All departments', 'Tax Operations', 'Revenue Assurance', 'Human Resources', 'Finance', 'Corporate Communications'];

export default function AcademyPage() {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [department, setDepartment] = useState('All departments');
  const [search, setSearch] = useState('');

  const visiblePresentations = publicPresentations.filter(item => {
    const matchesDepartment = department === 'All departments' || item.department === department;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term ||
      item.title.toLowerCase().includes(term) ||
      item.author.toLowerCase().includes(term) ||
      item.department.toLowerCase().includes(term);
    return matchesDepartment && matchesSearch;
  });

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.acad-anim', { opacity: 0, y: 20, duration: 0.5, stagger: 0.08, ease: 'power2.out' });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-2">
          <Presentation size={18} className="text-gray-500" strokeWidth={1.8} />
          <h1 className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Public Presentations</h1>
        </div>
        <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">A</button>
      </div>

      <div ref={ref} className="flex-1 overflow-y-auto main-content">
        {/* Hero */}
        <div className="bg-gradient-to-br from-[#0d1310] to-[#1a2420] px-7 py-12 text-white">
          <div className="acad-anim max-w-xl">
            <p className="text-[#B91C1C] text-xs font-bold mb-2 tracking-widest uppercase">Authorized public library</p>
            <h1 className="text-3xl font-bold mb-3 leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Presentations shared by<br />our staff and departments
            </h1>
            <p className="text-white/60 leading-relaxed mb-6">
              Browse and review presentations that staff and departments have explicitly authorized for public viewing.
            </p>
          </div>
        </div>

        <div className="px-7 py-7 space-y-8">
          {/* Public presentation search */}
          <div className="acad-anim">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Explore public presentations</h2>
              <span className="text-xs text-gray-400">{visiblePresentations.length} authorized results</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search presentations, staff, or departments"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-gray-100"
                />
              </div>
              <select
                value={department}
                onChange={event => setDepartment(event.target.value)}
                className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 outline-none"
              >
                {departments.map(option => <option key={option}>{option}</option>)}
              </select>
            </div>

            {visiblePresentations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visiblePresentations.map(presentation => (
                  <article
                    key={presentation.title}
                    className="rounded-2xl border border-gray-100 overflow-hidden bg-white hover:shadow-md transition-all group"
                  >
                    <div className="relative">
                      <img
                        src={presentation.img}
                        alt={presentation.title}
                        className="w-full h-36 object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-green-700 shadow-sm">
                        <ShieldCheck size={10} /> Publicly authorized
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold text-gray-900 leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>
                        {presentation.title}
                      </h3>
                      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                        <Building2 size={12} />
                        <span>{presentation.department}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-500">
                        <Users size={12} />
                        <span>{presentation.author}</span>
                      </div>
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-[11px] text-gray-400">{presentation.updated} · {presentation.views} views</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => navigate('/editor')}
                            title="View presentation"
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            title="Download presentation"
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
                <Presentation size={24} className="mx-auto mb-3 text-gray-300" />
                <p className="text-sm font-semibold text-gray-700">No authorized presentations found</p>
                <p className="text-xs text-gray-400 mt-1">Try another department or search term.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
