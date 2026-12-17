import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Share2, ChevronRight, Lock,
  ArrowUpRight, SlidersHorizontal, Sparkles, Plus, X, FileText, Presentation,
  ChevronLeft
} from 'lucide-react';
import { publicPresentations } from '@/data/publicPresentations';
import { taxPresentationTemplates } from '@/data/taxPresentationTemplates';
import { createAiChatSession } from '@/data/aiChatSessions';
import ExploreCarousel from '@/components/features/ExploreCarousel';
import TemplatePreviewModal, { type TemplateInfo } from '@/components/features/TemplatePreviewModal';

const discoveryColors = ['#B91C1C', '#475569', '#991B1B', '#64748B', '#7F1D1D'];
const discoverableUsers = [...new Set(publicPresentations.map(({ author }) => author))]
  .slice(0, 5)
  .map((name, index) => ({
    label: name,
    bg: discoveryColors[index % discoveryColors.length],
    color: '#fff',
    text: name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
  }));

const projects = [
  { name: 'Personal', color: '#facc15', locked: true },
  { name: 'Team project', color: '#a78bfa' },
];

/* ─── Main Page ───────────────────────────────────────── */
export default function HomePage() {
  const navigate = useNavigate();
  const [homePrompt, setHomePrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateInfo | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const selectedFilesCarouselRef = useRef<HTMLDivElement>(null);
  const [canScrollSelectedFilesPrevious, setCanScrollSelectedFilesPrevious] = useState(false);
  const [canScrollSelectedFilesNext, setCanScrollSelectedFilesNext] = useState(false);
  const [chatStartError, setChatStartError] = useState('');

  const getFileFormat = (file: File) => {
    const extension = file.name.split('.').pop()?.toUpperCase();
    if (extension === 'PDF') return { label: 'PDF', icon: FileText, color: 'text-red-600', background: 'bg-red-50' };
    if (extension === 'PPT' || extension === 'PPTX') return { label: extension, icon: Presentation, color: 'text-orange-600', background: 'bg-orange-50' };
    return { label: extension || 'FILE', icon: FileText, color: 'text-gray-600', background: 'bg-gray-100' };
  };

  const scrollSelectedFiles = (direction: 'previous' | 'next') => {
    selectedFilesCarouselRef.current?.scrollBy({
      left: direction === 'next' ? 230 : -230,
      behavior: 'smooth',
    });
  };

  const updateSelectedFilesScrollState = () => {
    const carousel = selectedFilesCarouselRef.current;
    if (!carousel) return;
    setCanScrollSelectedFilesPrevious(carousel.scrollLeft > 2);
    setCanScrollSelectedFilesNext(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2);
  };

  useEffect(() => {
    if (selectedFiles.length <= 3) {
      setCanScrollSelectedFilesPrevious(false);
      setCanScrollSelectedFilesNext(false);
      return;
    }
    updateSelectedFilesScrollState();
  }, [selectedFiles.length]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>

      {/* Top Bar */}
      <div className="relative flex items-center justify-between px-5 py-3 border-b border-black/8 shrink-0 bg-white">
        <div />
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            <Share2 size={15} className="text-gray-600" />
          </button>
          <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold hover:bg-blue-600 transition-colors">A</button>
        </div>
      </div>

      {/* Main scrollable content */}
      <div className="flex-1 overflow-y-auto main-content bg-white">
        <div className="max-w-4xl mx-auto px-6 py-10">

          {/* Greeting */}
          <h1 className="text-4xl font-bold text-gray-900 text-center mb-6 tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Good {greeting}, start creating!
          </h1>

          {/* AI presentation builder */}
          <form
            onSubmit={event => {
              event.preventDefault();
              try {
                const session = createAiChatSession(homePrompt);
                navigate(`/chat/${session.id}`);
              } catch (cause) {
                setChatStartError(cause instanceof Error ? cause.message : 'Could not start a saved chat.');
              }
            }}
            className="relative max-w-xl mx-auto mb-8"
          >
            <input
              ref={uploadInputRef}
              type="file"
              accept=".ppt,.pptx,.pdf"
              multiple
              className="hidden"
              aria-label="Upload presentation files"
              onChange={event => {
                const incomingFiles = Array.from(event.target.files ?? []);
                setSelectedFiles(currentFiles => {
                  const uniqueFiles = new Map(
                    currentFiles.map(file => [`${file.name}-${file.size}-${file.lastModified}`, file])
                  );
                  incomingFiles.forEach(file => {
                    uniqueFiles.set(`${file.name}-${file.size}-${file.lastModified}`, file);
                  });
                  return Array.from(uniqueFiles.values());
                });
                event.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              aria-label="Upload files"
              className="absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center rounded-md p-1 text-[#B91C1C] hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
            >
              <Plus size={14} />
            </button>
            <input
              type="text"
              aria-label="Build NRS slides"
              placeholder="Build NRS Slides in minutes..."
              maxLength={4000}
              value={homePrompt}
              onChange={event => setHomePrompt(event.target.value)}
              className="w-full pl-11 pr-24 py-3.5 rounded-2xl border border-gray-200 text-sm text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:bg-white transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-xl bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#991B1B]"
            >
              <Sparkles size={13} />
              Build
            </button>
          </form>
          {chatStartError && (
            <p role="alert" className="-mt-6 mb-6 text-center text-xs text-red-700">{chatStartError}</p>
          )}
          {selectedFiles.length > 0 && (
            <div className="mx-auto -mt-5 mb-8 max-w-xl" aria-live="polite">
              <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                <span>{selectedFiles.length} {selectedFiles.length === 1 ? 'file' : 'files'} selected</span>
                {selectedFiles.length > 3 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => scrollSelectedFiles('previous')}
                      disabled={!canScrollSelectedFilesPrevious}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-sm transition-all hover:scale-105 hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-300 disabled:shadow-none"
                      aria-label="Previous files"
                    >
                      <ChevronLeft size={14} strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollSelectedFiles('next')}
                      disabled={!canScrollSelectedFilesNext}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-sm transition-all hover:scale-105 hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-300 disabled:shadow-none"
                      aria-label="Next files"
                    >
                      <ChevronRight size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                )}
              </div>
              <div
                ref={selectedFilesCarouselRef}
                onScroll={updateSelectedFilesScrollState}
                className={selectedFiles.length > 3
                  ? 'flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                  : 'flex flex-wrap gap-2'}
              >
                {selectedFiles.map((file, index) => {
                  const format = getFileFormat(file);
                  const FormatIcon = format.icon;
                  return (
                    <div
                      key={`${file.name}-${file.size}-${index}`}
                      className={`flex max-w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs text-gray-700 ${
                        selectedFiles.length > 3 ? 'w-[220px] shrink-0 snap-start' : ''
                      }`}
                      title={file.name}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${format.background} ${format.color}`}>
                        <FormatIcon size={17} />
                      </span>
                      <span className="min-w-0">
                        <span className="block max-w-44 truncate font-medium">{file.name}</span>
                        <span className={`mt-0.5 block text-[10px] font-bold ${format.color}`}>{format.label}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFiles(currentFiles =>
                          currentFiles.filter((_, fileIndex) => fileIndex !== index)
                        )}
                        className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        aria-label={`Remove ${file.name}`}
                        title={`Remove ${file.name}`}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                className="mt-2 flex items-center gap-1 rounded px-1.5 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Clear selected files"
              >
                <X size={12} />
                Clear
              </button>
            </div>
          )}

          <div className="mx-auto mb-8 max-w-3xl bg-transparent px-4 py-3">
            <ExploreCarousel
              lightSurface
              compact
              items={taxPresentationTemplates}
              onPreview={item => setSelectedTemplate({
                name: item.title,
                category: item.tag,
                description: `A ready-to-edit NRS tax presentation for ${item.title.toLowerCase()}, with layouts for key figures, insights, and next steps.`,
                gradient: 'from-red-700 to-gray-900',
                slides: 10,
              })}
            />
          </div>

          {/* Integrations strip */}
          <div className="flex items-center gap-3 text-sm text-gray-500 mb-10 justify-center flex-wrap">
            <span className="font-medium text-gray-900">Discover public presentations from other users.</span>
            <span className="text-gray-400">Shared by NRS staff and departments.</span>
            <div className="flex items-center gap-1.5">
              {discoverableUsers.map(({ label, bg, color, text }) => (
                <div key={label} title={label}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-sm"
                  style={{ background: bg, color }}>
                  {text}
                </div>
              ))}
            </div>
            <button type="button" onClick={() => navigate('/academy')} className="flex items-center gap-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
              <SlidersHorizontal size={13} /> Staff <ArrowUpRight size={11} />
            </button>
            <button type="button" onClick={() => navigate('/academy')} className="flex items-center gap-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
              Departments <ArrowUpRight size={11} />
            </button>
          </div>

          {/* Bottom Two Columns */}
          <div className="grid grid-cols-2 gap-5">
            {/* Projects Panel */}
            <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => navigate('/projects')}
                  className="flex items-center gap-1 text-sm font-semibold text-gray-900 hover:text-gray-600 transition-colors"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Projects <ChevronRight size={14} />
                </button>
                <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors text-gray-500 font-bold text-lg leading-none">+</button>
              </div>
              <div className="space-y-1">
                {projects.map(p => (
                  <div key={p.name}
                    className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors group">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm shrink-0" style={{ background: p.color }} />
                      <span className="text-sm text-gray-800">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {p.locked && <Lock size={13} className="text-gray-400" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Create a Presentation Panel */}
            <div
              className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors group"
              onClick={() => navigate('/editor')}
            >
              <div className="relative mb-4 w-full max-w-[180px] h-28">
                <div className="absolute bottom-0 left-0 w-20 h-14 bg-white border border-gray-200 rounded-lg shadow-md" />
                <div className="absolute bottom-5 left-8 w-24 h-16 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <div className="p-2">
                    <div className="h-1.5 bg-gray-200 rounded w-3/4 mb-1.5" />
                    <div className="h-1 bg-gray-100 rounded w-full mb-1" />
                    <div className="h-1 bg-gray-100 rounded w-2/3" />
                  </div>
                </div>
                <div className="absolute bottom-5 right-0 w-16 h-12 bg-white border border-gray-200 rounded-lg shadow-sm" />
              </div>
              <p className="text-sm text-gray-500 group-hover:text-gray-700 transition-colors text-center">Create a presentation</p>
              <p className="text-xs text-gray-400 mt-0.5">Start from scratch or template</p>
            </div>
          </div>

          {/* Extra bottom padding for scroll clearance */}
          <div className="h-10" />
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
