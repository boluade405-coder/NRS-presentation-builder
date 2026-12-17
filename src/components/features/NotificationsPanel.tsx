import { useEffect, useRef, useState } from 'react';
import { X, Inbox } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { taxPresentationTemplates } from '@/data/taxPresentationTemplates';
import TemplatePreviewModal, { type TemplateInfo } from '@/components/features/TemplatePreviewModal';

interface Props {
  onClose: () => void;
  left?: number;
}

const templateGuideSteps = [
  'Browse the tax templates and select Preview to inspect the sample slide layouts.',
  'Use a layout as a guide to plan the story and sections for your briefing.',
  'In the editor, replace sample text, figures, dates, and sources with verified NRS information.',
];

export default function NotificationsPanel({ onClose, left = 80 }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'new' | 'inbox'>('new');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateInfo | null>(null);
  const navigate = useNavigate();

  const openTaxTemplates = () => {
    onClose();
    navigate('/');
  };

  // Entrance animation
  useEffect(() => {
    if (!panelRef.current) return;
    gsap.fromTo(panelRef.current,
      { opacity: 0, y: 12, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' }
    );
  }, []);

  // Click-outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <>
      <div
        ref={panelRef}
        className="fixed bottom-[32px] z-50 w-[378px] max-h-[540px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
        style={{ fontFamily: 'DM Sans, sans-serif', left }}
      >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
        <h2 className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Tax templates & guides
        </h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Tab Pills */}
      <div className="flex items-center gap-1.5 px-4 pb-3 shrink-0">
        <button
          onClick={() => setTab('new')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
            tab === 'new' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          What's new
        </button>
        <button
          onClick={() => setTab('inbox')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
            tab === 'inbox' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Inbox
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto notif-scroll">
        {tab === 'inbox' ? (
          /* Empty Inbox */
          <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Inbox size={26} className="text-gray-400" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Inbox is empty
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              You'll receive notifications here about your projects, collaborations, and system updates.
            </p>
          </div>
        ) : (
          <div className="px-4 pb-5 space-y-5">
            <section>
              <p className="text-xs text-gray-400 mb-2.5">Featured tax templates</p>
              <div className="grid grid-cols-2 gap-2">
                {taxPresentationTemplates.slice(0, 6).map(template => (
                  <button
                    key={template.title}
                    type="button"
                    aria-label={`Preview ${template.title}`}
                    onClick={() => setSelectedTemplate({
                      name: template.title,
                      category: template.tag,
                      description: `A ready-to-edit NRS tax presentation for ${template.title.toLowerCase()}, with layouts for key figures, insights, and next steps.`,
                      gradient: 'from-red-700 to-gray-900',
                      slides: 10,
                    })}
                    className="w-full overflow-hidden rounded-xl border border-gray-100 bg-white text-left transition-all hover:border-gray-200 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
                  >
                    <div className="relative">
                      <img
                        src={template.img}
                        alt=""
                        className="h-20 w-full object-cover"
                      />
                      <span className="absolute right-2 top-2 rounded-full bg-[#B91C1C] px-2 py-0.5 text-[9px] font-bold tracking-wide text-white shadow-sm">
                        NEW
                      </span>
                    </div>
                    <div className="p-2">
                      <p className="text-[10px] font-medium text-[#B91C1C]">{template.tag}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-gray-900" title={template.title}>
                        {template.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Explore six featured options, with <strong className="text-gray-900">15 tax templates</strong> available on the home page.
              </p>
              <button
                onClick={openTaxTemplates}
                className="text-sm text-[#B91C1C] font-semibold mt-1.5 hover:underline"
              >
                Browse all tax templates
              </button>
            </section>

            <section className="border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-400 mb-2.5">Quick guide</p>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">How to use a template</h3>
              <ol className="space-y-2.5">
                {templateGuideSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-gray-600 leading-relaxed">
                    <span className="w-5 h-5 shrink-0 rounded-full bg-red-50 text-[#B91C1C] text-xs font-semibold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-gray-400 mt-3">
                Treat sample slides as layout examples; verify all figures and sources before sharing.
              </p>
              <button
                onClick={openTaxTemplates}
                className="text-sm text-[#B91C1C] font-semibold mt-2 hover:underline"
              >
                Preview templates
              </button>
            </section>
          </div>
        )}
      </div>
      </div>
      {selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onUse={() => {
            setSelectedTemplate(null);
            onClose();
            navigate('/editor');
          }}
        />
      )}
    </>
  );
}
