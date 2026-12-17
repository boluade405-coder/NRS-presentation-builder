import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Layers, Sparkles, Palette, MapPin, LayoutTemplate,
  Zap, Bot, Globe, Search, Plus, ChevronRight, Trash2,
} from 'lucide-react';
import gsap from 'gsap';
import {
  deletePresentationFlow,
  readPresentationFlows,
  type PresentationFlow,
} from '@/data/presentationFlows';

const REFERENCES = [
  { id: 'speakers', label: 'Speakers', icon: Users },
  { id: 'elements', label: 'Elements', icon: Layers },
  { id: 'styles', label: 'Styles', icon: Sparkles },
  { id: 'color', label: 'Color', icon: Palette },
  { id: 'scenes', label: 'Scenes', icon: MapPin },
];

const CUSTOM = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'flows', label: 'Flows', icon: Zap },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'contexts', label: 'Contexts', icon: Globe },
];

interface Item { name: string; desc: string; tag: 'Flow' | 'Template'; img: string }

const ITEMS: Record<string, Item[]> = {
  flows: [],
  agents: [],
  contexts: [],
  elements: [],
  styles: [],
  color: [],
  scenes: [],
  speakers: [],
  templates: [
    { name: 'Startup Pitch Deck', desc: 'Complete investor presentation flow with 12 slides', tag: 'Template', img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=500&h=320&fit=crop&q=80' },
    { name: 'Product Launch Flow', desc: 'Auto-build product release slides end-to-end', tag: 'Flow', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=320&fit=crop&q=80' },
    { name: 'Brand Identity Deck', desc: 'Showcase brand guidelines with elegance', tag: 'Template', img: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=500&h=320&fit=crop&q=80' },
    { name: 'Data Report Flow', desc: 'Transform raw data into beautiful visual stories', tag: 'Flow', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=320&fit=crop&q=80' },
    { name: 'Sales Enablement', desc: 'Scalable sales decks for field teams', tag: 'Template', img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=500&h=320&fit=crop&q=80' },
    { name: 'Annual Report', desc: 'Executive-grade annual report presentations', tag: 'Template', img: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=500&h=320&fit=crop&q=80' },
  ],
};

const LABELS: Record<string, string> = {
  speakers: 'Speakers', elements: 'Elements', styles: 'Styles',
  color: 'Color', scenes: 'Scenes', templates: 'Templates',
  flows: 'Flows', agents: 'Agents', contexts: 'Contexts',
};

const EMPTY: Record<string, { title: string; desc: string }> = {
  flows: { title: 'No flows yet', desc: 'Flows are reusable workflows you can run from anywhere. Create one to automate your creative process.' },
  agents: { title: 'No agents yet', desc: 'Agents are AI-powered helpers that create and edit presentations on your behalf.' },
  contexts: { title: 'No contexts yet', desc: 'Contexts store your brand voice, style guides, and rules for consistent AI output.' },
  elements: { title: 'No elements yet', desc: 'Elements are reusable slide components like logos, icons, and design assets.' },
  styles: { title: 'No styles yet', desc: 'Styles let you define your visual aesthetic and apply it consistently across all slides.' },
  color: { title: 'No palettes yet', desc: 'Create brand color palettes and apply them to any presentation in one click.' },
  scenes: { title: 'No scenes yet', desc: 'Scenes are background environments and settings you can use across your slides.' },
  speakers: { title: 'No speakers yet', desc: 'Speaker profiles help AI tailor presentation voice and style for each presenter.' },
};

const ICON_MAP: Record<string, React.ElementType> = {
  flows: Zap, agents: Bot, contexts: Globe, elements: Layers,
  styles: Sparkles, color: Palette, scenes: MapPin, speakers: Users,
};

export default function AllToolsPage() {
  const navigate = useNavigate();
  const [section, setSection] = useState('flows');
  const [filter, setFilter] = useState<'All' | 'Private' | 'Shared'>('All');
  const [flows, setFlows] = useState<PresentationFlow[]>([]);
  const [flowError, setFlowError] = useState('');
  const gridRef = useRef<HTMLDivElement>(null);

  const items = ITEMS[section] || [];
  const label = LABELS[section] || section;
  const empty = EMPTY[section];
  const EmptyIcon = ICON_MAP[section] || Layers;
  const visibleFlows = flows.filter(flow => filter === 'All' || flow.visibility === filter);

  useEffect(() => {
    if (section !== 'flows') return;
    try {
      setFlows(readPresentationFlows());
      setFlowError('');
    } catch (error) {
      setFlows([]);
      setFlowError(error instanceof Error ? error.message : 'Saved flows could not be loaded.');
    }
  }, [section]);

  const handleDeleteFlow = (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      setFlows(deletePresentationFlow(id));
      setFlowError('');
    } catch (error) {
      setFlowError(error instanceof Error ? error.message : 'The flow could not be deleted.');
    }
  };

  useEffect(() => {
    if (!gridRef.current || (items.length === 0 && flows.length === 0)) return;
    const ctx = gsap.context(() => {
      gsap.from('.lib-card', { opacity: 0, y: 16, duration: 0.42, stagger: 0.07, ease: 'power2.out' });
    }, gridRef);
    return () => ctx.revert();
  }, [section, items.length, flows.length]);

  return (
    <div className="flex h-full overflow-hidden bg-white text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>

      {/* Inner Left Sidebar */}
      <div className="w-[264px] shrink-0 border-r border-gray-200 flex flex-col py-5 px-3 overflow-y-auto main-content">
        {/* References */}
        <div className="mb-6">
          <p className="text-[10px] font-bold text-gray-500 tracking-[0.12em] uppercase mb-2 px-2">References</p>
          {REFERENCES.map(({ id, label: lbl, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left mb-px ${
                section === id
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Icon size={15} strokeWidth={1.8} />
              {lbl}
            </button>
          ))}
        </div>

        {/* Custom */}
        <div>
          <p className="text-[10px] font-bold text-gray-500 tracking-[0.12em] uppercase mb-2 px-2">Custom</p>
          {CUSTOM.map(({ id, label: lbl, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left mb-px ${
                section === id
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Icon size={15} strokeWidth={1.8} />
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-gray-200 shrink-0">
          <nav className="flex items-center gap-2 text-sm">
            <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700 transition-colors">Library</button>
            <ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-medium">{label}</span>
          </nav>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-gray-500">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">A</button>
          </div>
        </div>

        {/* Content */}
        <div ref={gridRef} className="flex-1 overflow-y-auto main-content">
          {section === 'flows' && flowError && (
            <p role="alert" className="mx-7 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {flowError}
            </p>
          )}

          {/* Section Header */}
          <div className="flex items-center justify-between px-7 pt-7 pb-5 shrink-0">
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden">
                {(['All', 'Private', 'Shared'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-1.5 text-sm font-medium transition-all ${
                      filter === f ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {section === 'flows' && (
                <button
                  onClick={() => navigate('/flows')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#B91C1C] px-3 text-sm font-medium text-white transition-colors hover:bg-[#991B1B]"
                >
                  <Plus size={14} />
                  New Flow
                </button>
              )}
              <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
                <Search size={15} className="text-gray-500" />
              </button>
            </div>
          </div>

          {/* Empty or Items */}
          {section === 'flows' && !flowError && flows.length > 0 ? (
            visibleFlows.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 px-7 pb-8 sm:grid-cols-2 lg:grid-cols-3">
                {visibleFlows.map(flow => (
                  <article key={flow.id} className="lib-card rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md">
                    <div className="mb-4 flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        flow.visibility === 'Shared' ? 'bg-red-50 text-[#B91C1C]' : 'bg-gray-100 text-gray-600'
                      }`}>
                        <Zap size={11} />
                        {flow.visibility}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteFlow(flow.id, flow.name)}
                        aria-label={`Delete ${flow.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <h2 className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                      {flow.name}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-gray-500">
                      {flow.description || 'Reusable presentation workflow'}
                    </p>
                    <ol className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                      {flow.steps.slice(0, 3).map((step, index) => (
                        <li key={`${flow.id}-${index}`} className="flex items-start gap-2 text-xs leading-relaxed text-gray-600">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-semibold">
                            {index + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 text-xs text-gray-400">
                      {flow.steps.length} steps · Created {new Date(flow.createdAt).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center px-8 py-16 text-center">
                <h2 className="text-lg font-semibold text-gray-800">No {filter.toLowerCase()} flows</h2>
                <p className="mt-2 text-sm text-gray-500">Try another filter to see your saved flows.</p>
                <button onClick={() => setFilter('All')} className="mt-4 text-sm font-semibold text-[#B91C1C] hover:underline">
                  Show all flows
                </button>
              </div>
            )
          ) : section === 'flows' && flowError ? (
            <div className="px-7 py-8 text-sm text-gray-500">Resolve the saved-flow issue above before creating or deleting flows.</div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-5 border border-gray-200">
                <EmptyIcon size={26} className="text-gray-500" strokeWidth={1.5} />
              </div>
              <h2 className="text-xl font-semibold text-gray-700 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                {empty?.title || `No ${label.toLowerCase()} yet`}
              </h2>
              <p className="text-gray-500 text-sm max-w-md leading-relaxed">
                {empty?.desc || `Create your first ${label.toLowerCase()} to get started.`}
              </p>
              <button
                onClick={() => navigate(section === 'flows' ? '/flows' : '/editor')}
                className="mt-7 flex items-center gap-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all"
              >
                <Plus size={14} /> Create {label.endsWith('s') ? label.slice(0, -1) : label}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 px-7 pb-8">
              {items.map((item, i) => (
                <div
                  key={i}
                  className="lib-card rounded-xl overflow-hidden cursor-pointer group border border-gray-200 hover:border-gray-300 transition-all bg-white"
                  onClick={() => navigate('/editor')}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-400"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                      item.tag === 'Flow' ? 'bg-[#B91C1C] text-white' : 'bg-white/20 backdrop-blur-sm text-white'
                    }`}>
                      {item.tag === 'Flow' ? <Zap size={9} fill="white" /> : <LayoutTemplate size={9} />}
                      {item.tag}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-gray-700 transition-colors" style={{ fontFamily: 'Manrope, sans-serif' }}>{item.name}</p>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
