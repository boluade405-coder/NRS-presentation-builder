import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Layout, Palette, Sparkles, Type } from 'lucide-react';

type PresentationTone = 'Professional' | 'Bold' | 'Warm' | 'Minimal';
type BuilderPhase = 'planner' | 'outline';

interface BuilderBrief {
  topic: string;
  audience: string;
  purpose: string;
  slideCount: number;
  tone: PresentationTone;
}

interface OutlineSlide {
  title: string;
  summary: string;
  points: string[];
  imagePrompt: string;
  imagePlacement: 'left' | 'right' | 'background';
  imageStyle: 'photorealistic' | 'editorial' | 'illustration' | '3d';
}

const nrsTheme: {
  accent: string;
  cover: string;
  coverMuted: string;
  text: string;
  muted: string;
  ash: string;
  swatches: string[];
} = {
  accent: '#B91C1C',
  cover: '#B91C1C',
  coverMuted: '#F2F2F2',
  text: '#292929',
  muted: '#666666',
  ash: '#E5E5E5',
  swatches: ['#B91C1C', '#FFFFFF', '#E5E5E5'],
};

const makeTextElement = (
  id: string,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  color: string,
  bold = false,
  listStyle?: 'bullet',
) => ({
  id,
  type: 'text' as const,
  x,
  y,
  width,
  height,
  content,
  fontFamily: 'Manrope',
  fontSize,
  color,
  bold,
  align: 'left' as const,
  lineHeight: 1.3,
  verticalAlign: 'middle' as const,
  ...(listStyle ? { listStyle } : {}),
});

const buildEditorDocument = (brief: BuilderBrief, outline: OutlineSlide[]) => {
  const theme = nrsTheme;
  const slides = outline.map((item, index) => {
    if (index === 0) {
      return {
        id: `ai-slide-${index + 1}`,
        label: 'Title',
        bg: theme.cover,
        imagePrompt: item.imagePrompt,
        imagePlacement: item.imagePlacement,
        imageStyle: item.imageStyle,
        elements: [
          makeTextElement(`ai-${index}-eyebrow`, 'NRS PRESENTATION BRIEF', 8, 15, 80, 7, 11, '#ffffff', true),
          makeTextElement(`ai-${index}-title`, item.title, 8, 29, 84, 20, 32, '#ffffff', true),
          makeTextElement(`ai-${index}-subtitle`, item.summary, 9, 58, 80, 16, 16, theme.coverMuted),
          ...item.points.map((point, pointIndex) => makeTextElement(
            `ai-${index}-point-${pointIndex}`,
            point,
            9,
            79 + pointIndex * 6,
            80,
            5,
            10,
            theme.coverMuted,
          )),
        ],
      };
    }

    return {
      id: `ai-slide-${index + 1}`,
      label: item.title,
      bg: theme.ash,
      imagePrompt: item.imagePrompt,
      imagePlacement: item.imagePlacement,
      imageStyle: item.imageStyle,
      elements: [
        {
          id: `ai-${index}-surface`,
          type: 'rectangle' as const,
          x: 4,
          y: 4,
          width: 92,
          height: 92,
          background: '#ffffff',
          outline: '#ffffff',
        },
        {
          id: `ai-${index}-accent`,
          type: 'rectangle' as const,
          x: 8,
          y: 13,
          width: 1,
          height: 11,
          background: theme.accent,
          outline: theme.accent,
        },
        makeTextElement(`ai-${index}-section`, `SECTION ${String(index).padStart(2, '0')}`, 11, 13, 75, 6, 10, theme.accent, true),
        makeTextElement(`ai-${index}-title`, item.title, 8, 23, 84, 12, 25, theme.text, true),
        makeTextElement(`ai-${index}-summary`, item.summary, 9, 39, 82, 15, 15, theme.muted),
        ...item.points.map((point, pointIndex) => makeTextElement(
          `ai-${index}-point-${pointIndex}`,
          point,
          10,
          59 + pointIndex * 10,
          81,
          8,
          13,
          theme.text,
          false,
          'bullet',
        )),
      ],
    };
  });

  return {
    version: 1 as const,
    title: outline[0]?.title.trim() || brief.topic.trim(),
    slides,
    comments: [],
    master: {
      background: theme.ash,
      fontFamily: 'Manrope',
      footer: 'Created with NRS AI',
      showPageNumbers: true,
      showDate: false,
    },
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);

const isOutlineSlide = (value: unknown): value is OutlineSlide => (
  isRecord(value)
  && typeof value.title === 'string'
  && typeof value.summary === 'string'
  && typeof value.imagePrompt === 'string'
  && (value.imagePlacement === 'left' || value.imagePlacement === 'right' || value.imagePlacement === 'background')
  && (value.imageStyle === 'photorealistic' || value.imageStyle === 'editorial' || value.imageStyle === 'illustration' || value.imageStyle === '3d')
  && Array.isArray(value.points)
  && value.points.length === 3
  && value.points.every(point => typeof point === 'string')
);

const requestGeneratedSlides = async (
  action: 'outline' | 'slides',
  brief: BuilderBrief,
  outline?: OutlineSlide[],
): Promise<OutlineSlide[]> => {
  const response = await fetch('/api/ai/presentation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, brief, ...(outline ? { outline } : {}) }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The AI service returned an unreadable response. Please try again.');
  }

  if (!response.ok || !isRecord(payload) || payload.success !== true) {
    const message = isRecord(payload) && typeof payload.error === 'string'
      ? payload.error
      : 'The AI service could not complete this request. Please try again.';
    const details = isRecord(payload) && Array.isArray(payload.details)
      ? payload.details.filter((detail): detail is string => typeof detail === 'string')
      : [];
    throw new Error(details.length ? `${message}\n${details.join('\n')}` : message);
  }

  if (
    !Array.isArray(payload.slides)
    || payload.slides.length !== brief.slideCount
    || !payload.slides.every(isOutlineSlide)
  ) {
    throw new Error(`The AI service returned incomplete slide content. Expected ${brief.slideCount} valid slides.`);
  }

  return payload.slides;
};

export default function AiBuilderPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<BuilderPhase>('planner');
  const [brief, setBrief] = useState<BuilderBrief>({
    topic: '',
    audience: 'Executives and decision-makers',
    purpose: 'Inform and align',
    slideCount: 8,
    tone: 'Professional',
  });
  const [outline, setOutline] = useState<OutlineSlide[] | null>(null);
  const [error, setError] = useState('');
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  const [isGeneratingPresentation, setIsGeneratingPresentation] = useState(false);
  const theme = nrsTheme;

  useEffect(() => {
    const prompt = new URLSearchParams(window.location.search).get('prompt')?.trim();
    if (prompt) setBrief(current => ({ ...current, topic: prompt }));
  }, []);

  const updateBrief = <K extends keyof BuilderBrief>(key: K, value: BuilderBrief[K]) => {
    setBrief(current => ({ ...current, [key]: value }));
  };

  const createOutline = async () => {
    if (!brief.topic.trim()) return;
    setError('');
    setIsGeneratingOutline(true);
    try {
      const generatedOutline = await requestGeneratedSlides('outline', brief);
      setOutline(generatedOutline);
      setPhase('outline');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not generate an outline. Please try again.');
    } finally {
      setIsGeneratingOutline(false);
    }
  };

  const createPresentation = async () => {
    if (!outline) return;
    setError('');
    setIsGeneratingPresentation(true);
    try {
      const generatedSlides = await requestGeneratedSlides('slides', brief, outline);
      const document = buildEditorDocument(brief, generatedSlides);
      const currentDocumentRaw = window.localStorage.getItem('nrs-presentation-editor-document');
      if (currentDocumentRaw) {
        const currentDocument: unknown = JSON.parse(currentDocumentRaw);
        if (
          !isRecord(currentDocument)
          || currentDocument.version !== 1
          || typeof currentDocument.title !== 'string'
          || !Array.isArray(currentDocument.slides)
          || !Array.isArray(currentDocument.comments)
          || !isRecord(currentDocument.master)
        ) {
          throw new Error('The saved editor file could not be validated, so it was not replaced.');
        }

        const historyRaw = window.localStorage.getItem('nrs-presentation-editor-versions');
        const history: unknown = historyRaw ? JSON.parse(historyRaw) : [];
        if (!Array.isArray(history)) {
          throw new Error('The saved version history is invalid, so the current file was not replaced.');
        }
        const snapshot = {
          id: `before-ai-${Date.now()}`,
          label: `Before AI draft · ${currentDocument.title}`,
          createdAt: new Date().toISOString(),
          document: currentDocument,
        };
        window.localStorage.setItem('nrs-presentation-editor-versions', JSON.stringify([snapshot, ...history].slice(0, 20)));
      }

      window.localStorage.setItem('nrs-presentation-editor-document', JSON.stringify(document));
      navigate('/editor');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the presentation. Please try again.');
    } finally {
      setIsGeneratingPresentation(false);
    }
  };

  const stepIndex = phase === 'planner' ? 0 : 1;
  const steps = ['Planner', 'Outline', 'Design', 'Canvas'];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          Home
        </button>
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          <Sparkles size={16} className="text-[#B91C1C]" />
          AI Builder
        </div>
      </header>

      <main className="main-content flex-1 overflow-y-auto px-5 py-8 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B91C1C]">From brief to presentation</p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Build a presentation around your idea
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500">
              Plan the audience, topic, purpose, slide count, and tone. Review the outline and design, then open an editable draft in the canvas.
            </p>
          </div>

          <ol aria-label="Presentation workflow" className="mb-8 flex items-center justify-center">
            {steps.map((step, index) => {
              const complete = index < stepIndex;
              const active = index === stepIndex || (phase === 'outline' && index === 2);
              return (
                <li key={step} className="flex items-center">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                      complete ? 'bg-gray-200 text-gray-700' : active ? 'bg-[#B91C1C] text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {complete ? <Check size={14} /> : index + 1}
                    </span>
                    <span className={`hidden text-xs font-medium sm:block ${active || complete ? 'text-gray-800' : 'text-gray-400'}`}>{step}</span>
                  </div>
                  {index < steps.length - 1 && <span className="mx-3 h-px w-8 bg-gray-200 sm:mx-5 sm:w-12" />}
                </li>
              );
            })}
          </ol>

          <div className="rounded-2xl border border-gray-200 border-l-4 border-l-[#B91C1C] bg-gray-50 px-4 py-3 text-xs leading-5 text-gray-700">
            Ollama generates the outline and slide content through the local service. Your brief is sent to the configured Ollama host, and the editable deck is saved in this browser.
          </div>

          {phase === 'planner' ? (
            <section aria-label="AI presentation planner" className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>1. Plan your presentation</h2>
                <p className="mt-1 text-sm text-gray-500">A clear brief gives the outline a specific audience and goal.</p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="md:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Topic</span>
                  <input
                    autoFocus
                    required
                    maxLength={140}
                    value={brief.topic}
                    onChange={event => updateBrief('topic', event.target.value)}
                    placeholder="e.g. 2027 market expansion strategy"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/10"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Audience</span>
                  <input
                    value={brief.audience}
                    onChange={event => updateBrief('audience', event.target.value)}
                    placeholder="Who is this for?"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/10"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Purpose</span>
                  <select
                    value={brief.purpose}
                    onChange={event => updateBrief('purpose', event.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/10"
                  >
                    {['Inform and align', 'Educate', 'Persuade', 'Pitch an idea', 'Report results'].map(purpose => (
                      <option key={purpose}>{purpose}</option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Number of slides</span>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={brief.slideCount}
                    onChange={event => {
                      const count = Number(event.target.value);
                      updateBrief('slideCount', Number.isFinite(count) ? Math.min(20, Math.max(3, Math.floor(count))) : 3);
                    }}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/10"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Tone</span>
                  <select
                    value={brief.tone}
                    onChange={event => updateBrief('tone', event.target.value as PresentationTone)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/10"
                  >
                    {(['Professional', 'Bold', 'Warm', 'Minimal'] as PresentationTone[]).map(tone => (
                      <option key={tone}>{tone}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={createOutline}
                  disabled={!brief.topic.trim() || isGeneratingOutline}
                  className="flex items-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isGeneratingOutline ? 'Generating outline…' : 'Generate outline'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </section>
          ) : outline && (
            <section aria-label="Presentation outline and design" className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>2. Review your outline</h2>
                    <p className="mt-1 text-sm text-gray-500">{outline.length} slides · Edit any title before building.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhase('planner')}
                    className="text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
                  >
                    Edit brief
                  </button>
                </div>

                <ol className="space-y-2.5">
                  {outline.map((item, index) => (
                    <li key={`outline-${index}`} className="flex gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3.5">
                      <span className="mt-2 text-xs font-semibold text-gray-400">{String(index + 1).padStart(2, '0')}</span>
                      <div className="min-w-0 flex-1">
                        <input
                          aria-label={`Slide ${index + 1} title`}
                          value={item.title}
                          onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                            slideIndex === index ? { ...slide, title: event.target.value } : slide
                          )) ?? null)}
                          className="w-full bg-transparent text-sm font-semibold text-gray-900 outline-none"
                        />
                        <textarea
                          aria-label={`Slide ${index + 1} summary`}
                          rows={2}
                          value={item.summary}
                          onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                            slideIndex === index ? { ...slide, summary: event.target.value } : slide
                          )) ?? null)}
                          className="mt-1 w-full resize-y rounded-md bg-transparent text-xs leading-5 text-gray-500 outline-none focus:bg-white focus:ring-1 focus:ring-[#B91C1C]/30"
                        />
                        <div className="mt-2 space-y-1.5">
                          {item.points.map((point, pointIndex) => (
                            <label key={`point-${pointIndex}`} className="flex items-center gap-2">
                              <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-gray-400" />
                              <input
                                aria-label={`Slide ${index + 1} key point ${pointIndex + 1}`}
                                value={point}
                                onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                                  slideIndex === index
                                    ? { ...slide, points: slide.points.map((text, textIndex) => textIndex === pointIndex ? event.target.value : text) }
                                    : slide
                                )) ?? null)}
                                className="w-full min-w-0 rounded-md bg-transparent text-xs leading-5 text-gray-600 outline-none focus:bg-white focus:ring-1 focus:ring-[#B91C1C]/30"
                              />
                            </label>
                          ))}
                        </div>
                        <div className="mt-3 grid gap-2 border-t border-gray-200 pt-3 sm:grid-cols-2">
                          <label className="sm:col-span-2">
                            <span className="mb-1 block text-[11px] font-medium text-gray-500">Image prompt</span>
                            <textarea
                              aria-label={`Slide ${index + 1} image prompt`}
                              maxLength={500}
                              value={item.imagePrompt}
                              onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                                slideIndex === index ? { ...slide, imagePrompt: event.target.value } : slide
                              )) ?? null)}
                              rows={2}
                              className="w-full resize-y rounded-md bg-white px-2 py-1.5 text-xs leading-5 text-gray-600 outline-none ring-1 ring-gray-200 focus:ring-[#B91C1C]/30"
                            />
                          </label>
                          <label>
                            <span className="mb-1 block text-[11px] font-medium text-gray-500">Placement</span>
                            <select
                              aria-label={`Slide ${index + 1} image placement`}
                              value={item.imagePlacement}
                              onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                                slideIndex === index ? { ...slide, imagePlacement: event.target.value as OutlineSlide['imagePlacement'] } : slide
                              )) ?? null)}
                              className="w-full rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-[#B91C1C]"
                            >
                              <option value="left">Left</option>
                              <option value="right">Right</option>
                              <option value="background">Background</option>
                            </select>
                          </label>
                          <label>
                            <span className="mb-1 block text-[11px] font-medium text-gray-500">Style</span>
                            <select
                              aria-label={`Slide ${index + 1} image style`}
                              value={item.imageStyle}
                              onChange={event => setOutline(current => current?.map((slide, slideIndex) => (
                                slideIndex === index ? { ...slide, imageStyle: event.target.value as OutlineSlide['imageStyle'] } : slide
                              )) ?? null)}
                              className="w-full rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-[#B91C1C]"
                            >
                              <option value="photorealistic">Photorealistic</option>
                              <option value="editorial">Editorial</option>
                              <option value="illustration">Illustration</option>
                              <option value="3d">3D</option>
                            </select>
                          </label>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setPhase('planner')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    <ArrowLeft size={15} />
                    Back to planner
                  </button>
                  <button
                    type="button"
                    onClick={createPresentation}
                    disabled={isGeneratingPresentation}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:cursor-wait disabled:opacity-60"
                  >
                    {isGeneratingPresentation ? 'Generating slides…' : 'Generate editable presentation'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Palette size={16} className="text-[#B91C1C]" />
                  <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>3. Design direction</h2>
                </div>
                <p className="mb-4 text-sm leading-6 text-gray-500">
                  An NRS brand system is ready: red accents, white slide surfaces, and ash-gray backgrounds.
                </p>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Layout size={15} className="mt-0.5 text-gray-400" />
                    <div><p className="font-medium text-gray-800">Layout</p><p className="text-xs text-gray-500">Title cover and structured content slides</p></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Type size={15} className="mt-0.5 text-gray-400" />
                    <div><p className="font-medium text-gray-800">Typography</p><p className="text-xs text-gray-500">Manrope headings with clear, readable body text</p></div>
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-2">
                  {theme.swatches.map(color => (
                    <span key={color} aria-label={`Palette color ${color}`} className="h-8 flex-1 rounded-lg border border-black/5" style={{ backgroundColor: color }} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">NRS palette · Red · White · Ash</p>
                <p className="mt-5 rounded-xl bg-gray-50 p-3 text-xs leading-5 text-gray-500">
                  Images and charts can be added or adjusted in the canvas editor after the draft is generated.
                </p>
              </aside>
            </section>
          )}

          {error && <p role="alert" className="mx-auto mt-4 max-w-5xl whitespace-pre-line rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </div>
      </main>
    </div>
  );
}
