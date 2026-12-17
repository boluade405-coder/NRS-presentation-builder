import { useState, useEffect, useRef, useCallback, type ChangeEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Image, Presentation, ChevronLeft, ChevronRight, X, Sparkles,
  Share2, Lock, Undo2, Redo2, ZoomIn, ZoomOut, Plus, AlignLeft, PanelLeftOpen,
  Type, Palette, Layers, Copy, Scissors, ClipboardPaste,
  Paintbrush, Trash2, Circle, Square, Minus, List, ListOrdered, AlignCenter,
  AlignRight, AlignJustify, Bold, Italic, Underline, Strikethrough, Highlighter, Play,
} from 'lucide-react';
import TemplatePreviewModal, { type TemplateInfo } from '@/components/features/TemplatePreviewModal';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { publicPresentations } from '@/data/publicPresentations';
import gsap from 'gsap';

const subTabs = ['Creations', 'My templates', 'Academy'] as const;
type EditorLibraryTab = typeof subTabs[number];

const darkTemplates = [
  { id: 1, title: 'Replace your content', subtitle: 'Swap placeholder text and images instantly', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=380&fit=crop&q=80', gradient: 'from-blue-600' },
  { id: 2, title: 'Product in lifestyle scene', subtitle: 'Place your product in a dynamic slide scene', img: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&h=380&fit=crop&q=80', gradient: 'from-purple-600' },
  { id: 3, title: 'Change your background', subtitle: 'Pick a new background for any slide', img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&h=380&fit=crop&q=80', gradient: 'from-emerald-600' },
  { id: 4, title: 'Create a hero shot', subtitle: 'Build a standout opening slide', img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=380&fit=crop&q=80', gradient: 'from-rose-600' },
  { id: 5, title: 'Data visualization', subtitle: 'Turn raw data into beautiful charts', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=380&fit=crop&q=80', gradient: 'from-amber-600' },
  { id: 6, title: 'Team introduction', subtitle: 'Present your team with style', img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=380&fit=crop&q=80', gradient: 'from-blue-600' },
];

type SlideElementType = 'text' | 'rectangle' | 'rounded' | 'circle' | 'arrow' | 'line' | 'scribble';
type TextCase = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
type ListStyle = 'none' | 'bullet' | 'number';

interface SlideElement {
  id: string;
  type: SlideElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  highlight?: string;
  background?: string;
  outline?: string;
  letterSpacing?: number;
  textCase?: TextCase;
  align?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  indent?: number;
  direction?: 'ltr' | 'rtl';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  columns?: number;
  listStyle?: ListStyle;
  shadow?: boolean;
  points?: string;
  rotation?: number;
  locked?: boolean;
  hidden?: boolean;
  groupId?: string;
}

interface EditorSlide {
  id: string;
  label: string;
  bg: string;
  elements: SlideElement[];
  imagePrompt?: string;
  imagePlacement?: 'left' | 'right' | 'background';
  imageStyle?: 'photorealistic' | 'editorial' | 'illustration' | '3d';
  transition?: SlideTransition;
  notes?: string;
}

interface SlideComment {
  id: string;
  slideId: string;
  elementId?: string;
  author: string;
  text: string;
  createdAt: string;
  resolved: boolean;
  replies: { id: string; author: string; text: string; createdAt: string }[];
}

interface SlideMasterSettings {
  background: string;
  fontFamily: string;
  footer: string;
  showPageNumbers: boolean;
  showDate: boolean;
}

interface EditorDocument {
  version: 1;
  title: string;
  slides: EditorSlide[];
  comments: SlideComment[];
  master: SlideMasterSettings;
}

interface EditorVersion {
  id: string;
  label: string;
  createdAt: string;
  document: EditorDocument;
}

type EditorViewMode = 'normal' | 'sorter' | 'reading' | 'outline' | 'notes';

const isEditorDocument = (value: unknown): value is EditorDocument => {
  if (!value || typeof value !== 'object') return false;
  const document = value as Partial<EditorDocument>;
  return document.version === 1
    && typeof document.title === 'string'
    && Array.isArray(document.slides)
    && document.slides.length > 0
    && document.slides.every(slide => slide
      && typeof slide.id === 'string'
      && typeof slide.label === 'string'
      && typeof slide.bg === 'string'
      && (slide.imagePrompt === undefined || typeof slide.imagePrompt === 'string')
      && (slide.imagePlacement === undefined || slide.imagePlacement === 'left' || slide.imagePlacement === 'right' || slide.imagePlacement === 'background')
      && (slide.imageStyle === undefined || slide.imageStyle === 'photorealistic' || slide.imageStyle === 'editorial' || slide.imageStyle === 'illustration' || slide.imageStyle === '3d')
      && Array.isArray(slide.elements)
      && slide.elements.every(element => element
        && typeof element.id === 'string'
        && ['text', 'rectangle', 'rounded', 'circle', 'arrow', 'line', 'scribble'].includes(element.type)
        && typeof element.x === 'number'
        && typeof element.y === 'number'
        && typeof element.width === 'number'
        && typeof element.height === 'number'
        && [element.x, element.y, element.width, element.height].every(Number.isFinite)
        && element.x >= 0
        && element.y >= 0
        && element.width > 0
        && element.height > 0
        && element.x + element.width <= 100
        && element.y + element.height <= 100))
    && Array.isArray(document.comments)
    && document.comments.every(comment => comment
      && typeof comment.id === 'string'
      && typeof comment.slideId === 'string'
      && typeof comment.author === 'string'
      && typeof comment.text === 'string'
      && typeof comment.createdAt === 'string'
      && typeof comment.resolved === 'boolean'
      && Array.isArray(comment.replies)
      && comment.replies.every(reply => reply
        && typeof reply.id === 'string'
        && typeof reply.author === 'string'
        && typeof reply.text === 'string'
        && typeof reply.createdAt === 'string'))
    && !!document.master
    && typeof document.master.background === 'string'
    && typeof document.master.fontFamily === 'string'
    && typeof document.master.footer === 'string'
    && typeof document.master.showDate === 'boolean'
    && typeof document.master.showPageNumbers === 'boolean';
};

const isEditorVersion = (value: unknown): value is EditorVersion => {
  if (!value || typeof value !== 'object') return false;
  const version = value as Partial<EditorVersion>;
  return typeof version.id === 'string'
    && typeof version.label === 'string'
    && typeof version.createdAt === 'string'
    && isEditorDocument(version.document);
};

const pptxHexColor = (value: string | undefined, fallback: string) => (
  value && /^#[\da-f]{6}$/i.test(value) ? value.slice(1) : fallback
);
type SlideTransitionType = 'none' | 'fade' | 'push' | 'wipe' | 'split' | 'reveal' | 'morph' | 'zoom' | 'cover' | 'uncover';
type TransitionDirection = 'left' | 'right' | 'up' | 'down';
type TransitionSound = 'none' | 'chime' | 'whoosh';
interface SlideTransition {
  type: SlideTransitionType;
  duration: number;
  direction: TransitionDirection;
  sound: TransitionSound;
  advanceOnClick: boolean;
  advanceAfter: number;
}
interface PendingSlideTransition {
  transition: SlideTransition;
  sourceSlide: EditorSlide;
}
interface DesignPreset {
  id: string;
  name: string;
  background: string;
  foreground: string;
  mutedForeground: string;
  fontFamily: string;
  accent: string;
  swatches: string[];
}
interface ClipboardState {
  type: 'text' | 'shape' | 'image' | 'group';
  elements: SlideElement[];
}
const designPresets: DesignPreset[] = [
  {
    id: 'midnight', name: 'Midnight', background: 'linear-gradient(135deg,#1e3a5f,#0d1310)',
    foreground: '#ffffff', mutedForeground: '#cbd5e1', fontFamily: 'Manrope', accent: '#B91C1C',
    swatches: ['#0d1310', '#1e3a5f', '#B91C1C'],
  },
  {
    id: 'paper', name: 'Paper', background: '#ffffff',
    foreground: '#111827', mutedForeground: '#4b5563', fontFamily: 'DM Sans', accent: '#2563eb',
    swatches: ['#ffffff', '#111827', '#2563eb'],
  },
  {
    id: 'ocean', name: 'Ocean', background: 'linear-gradient(135deg,#123b50,#0f766e)',
    foreground: '#f0fdfa', mutedForeground: '#a7f3d0', fontFamily: 'Manrope', accent: '#2dd4bf',
    swatches: ['#123b50', '#0f766e', '#2dd4bf'],
  },
  {
    id: 'warm', name: 'Warm', background: 'linear-gradient(135deg,#431407,#9a3412)',
    foreground: '#fff7ed', mutedForeground: '#fed7aa', fontFamily: 'DM Sans', accent: '#fb923c',
    swatches: ['#431407', '#9a3412', '#fb923c'],
  },
];

const defaultSlideTransition: SlideTransition = {
  type: 'fade',
  duration: 0.25,
  direction: 'left',
  sound: 'none',
  advanceOnClick: false,
  advanceAfter: 0,
};

const transitionOffset = (direction: TransitionDirection) => ({
  left: { xPercent: 100, yPercent: 0 },
  right: { xPercent: -100, yPercent: 0 },
  up: { xPercent: 0, yPercent: 100 },
  down: { xPercent: 0, yPercent: -100 },
}[direction]);

const transitionClipPath = (direction: TransitionDirection) => ({
  left: 'inset(0 0 0 100%)',
  right: 'inset(0 100% 0 0)',
  up: 'inset(100% 0 0 0)',
  down: 'inset(0 0 100% 0)',
}[direction]);

const clearTransitionStyles = (element: HTMLDivElement) => {
  gsap.set(element, { clearProps: 'transform,opacity,clipPath,filter' });
};

const animateSlideIn = (
  element: HTMLDivElement,
  transition: SlideTransition,
  duration: number,
  onComplete?: () => void,
): gsap.core.Tween | null => {
  const finish = () => {
    clearTransitionStyles(element);
    onComplete?.();
  };
  const tween = { duration, ease: 'power2.inOut', onComplete: finish } as const;
  const offset = transitionOffset(transition.direction);

  switch (transition.type) {
    case 'none':
      finish();
      return null;
    case 'fade':
      return gsap.fromTo(element, { opacity: 0 }, { ...tween, opacity: 1 });
    case 'push':
    case 'cover':
      return gsap.fromTo(element, { ...offset, opacity: transition.type === 'push' ? 0.8 : 1 }, {
        ...tween, xPercent: 0, yPercent: 0, opacity: 1,
      });
    case 'wipe':
    case 'reveal':
      return gsap.fromTo(element, { clipPath: transitionClipPath(transition.direction) }, {
        ...tween, clipPath: 'inset(0 0 0 0)',
      });
    case 'split':
      return gsap.fromTo(element, { clipPath: 'inset(0 50% 0 50%)' }, {
        ...tween, clipPath: 'inset(0 0 0 0)',
      });
    case 'morph':
      return gsap.fromTo(element, { opacity: 0, scale: 0.94, filter: 'blur(6px)' }, {
        ...tween, opacity: 1, scale: 1, filter: 'blur(0px)',
      });
    case 'zoom':
      return gsap.fromTo(element, { opacity: 0, scale: 0.72 }, {
        ...tween, opacity: 1, scale: 1,
      });
    case 'uncover':
      return gsap.fromTo(element, { ...offset, opacity: 0 }, {
        ...tween, xPercent: 0, yPercent: 0, opacity: 1,
      });
  }
};

const animateSlideOut = (
  element: HTMLDivElement,
  transition: SlideTransition,
  duration: number,
  onComplete: () => void,
): gsap.core.Tween | null => {
  const finish = () => {
    clearTransitionStyles(element);
    onComplete();
  };
  const tween = { duration, ease: 'power2.inOut', onComplete: finish } as const;
  const offset = transitionOffset(transition.direction);

  switch (transition.type) {
    case 'none':
      finish();
      return null;
    case 'fade':
    case 'cover':
      return gsap.to(element, { ...tween, opacity: 0 });
    case 'push':
    case 'uncover':
      return gsap.to(element, {
        ...tween, xPercent: -offset.xPercent, yPercent: -offset.yPercent,
      });
    case 'wipe':
    case 'reveal':
      return gsap.to(element, { ...tween, clipPath: transitionClipPath(transition.direction) });
    case 'split':
      return gsap.to(element, { ...tween, clipPath: 'inset(0 50% 0 50%)' });
    case 'morph':
      return gsap.to(element, { ...tween, opacity: 0, scale: 1.06, filter: 'blur(6px)' });
    case 'zoom':
      return gsap.to(element, { ...tween, opacity: 0, scale: 1.25 });
  }
};

const animateMorphElements = (
  frame: HTMLDivElement,
  sourceSlide: EditorSlide,
  targetSlide: EditorSlide,
  duration: number,
  onComplete?: () => void,
): gsap.core.Timeline => {
  const bounds = frame.getBoundingClientRect();
  const sourceByType = new Map<SlideElementType, SlideElement[]>();
  const targetNodes = Array.from(frame.querySelectorAll<HTMLElement>('[data-slide-element-id]'));
  const targetIndexes = new Map<SlideElementType, number>();
  sourceSlide.elements.forEach(element => {
    const sameType = sourceByType.get(element.type) ?? [];
    sameType.push(element);
    sourceByType.set(element.type, sameType);
  });

  const timeline = gsap.timeline({
    onComplete: () => {
      targetNodes.forEach(node => gsap.set(node, { clearProps: 'transform,opacity,transformOrigin' }));
      onComplete?.();
    },
  });

  targetSlide.elements.forEach((element, index) => {
    const node = targetNodes.find(candidate => candidate.dataset.slideElementId === element.id);
    if (!node) return;
    const typeIndex = targetIndexes.get(element.type) ?? 0;
    targetIndexes.set(element.type, typeIndex + 1);
    const source = sourceByType.get(element.type)?.[typeIndex];
    const from = source
      ? {
          x: ((source.x - element.x) / 100) * bounds.width,
          y: ((source.y - element.y) / 100) * bounds.height,
          scaleX: source.width / element.width,
          scaleY: source.height / element.height,
          opacity: 0.55,
          transformOrigin: 'top left',
        }
      : { scale: 0.9, opacity: 0 };
    timeline.fromTo(node, from, {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      transformOrigin: 'top left',
      duration,
      ease: 'power2.inOut',
    }, index * 0.02);
  });

  return timeline;
};

const makeText = (content: string, x: number, y: number, width: number, height: number, options: Partial<SlideElement> = {}): SlideElement => ({
  id: options.id ?? `text-${x}-${y}-${content.slice(0, 12)}`,
  type: 'text',
  x, y, width, height, content,
  fontFamily: 'Manrope',
  fontSize: 20,
  color: '#ffffff',
  align: 'left',
  lineHeight: 1.3,
  verticalAlign: 'middle',
  ...options,
});

const makeShape = (type: SlideElementType, x: number, y: number, width: number, height: number, options: Partial<SlideElement> = {}): SlideElement => ({
  id: options.id ?? `shape-${type}-${x}-${y}`,
  type,
  x, y, width, height,
  background: 'transparent',
  outline: '#B91C1C',
  ...options,
});

const createInitialSlides = (): EditorSlide[] => [
  {
    id: 'slide-title', label: 'Title', bg: 'linear-gradient(135deg,#1e3a5f,#0d1310)',
    elements: [
      makeShape('line', 44, 34, 12, 0.5, { outline: 'rgba(255,255,255,.5)' }),
      makeText('Your Presentation Title', 12, 42, 76, 12, { fontSize: 32, bold: true, align: 'center' }),
      makeText('Subtitle · 2026 · Author', 18, 57, 64, 8, { fontSize: 14, color: 'rgba(255,255,255,.65)', align: 'center' }),
    ],
  },
  {
    id: 'slide-content', label: 'Content', bg: '#ffffff',
    elements: [
      makeText('OVERVIEW', 8, 12, 40, 6, { fontSize: 9, bold: true, color: '#9ca3af', textCase: 'uppercase', letterSpacing: 1.5 }),
      makeText('Key Insights', 8, 21, 54, 12, { fontSize: 24, bold: true, color: '#111827' }),
      makeText('First critical insight for your audience', 9, 39, 55, 8, { fontSize: 14, color: '#4b5563', listStyle: 'bullet' }),
      makeText('Data-backed argument that supports the thesis', 9, 51, 55, 8, { fontSize: 14, color: '#4b5563', listStyle: 'bullet' }),
      makeText('Actionable conclusion driving decisions', 9, 63, 55, 8, { fontSize: 14, color: '#4b5563', listStyle: 'bullet' }),
      makeShape('rounded', 70, 18, 23, 64, { background: '#f3f4f6', outline: '#e5e7eb' }),
      makeText('Image', 71, 45, 21, 10, { fontSize: 12, color: '#9ca3af', align: 'center' }),
    ],
  },
  {
    id: 'slide-data', label: 'Data', bg: '#f9fafb',
    elements: [
      makeText('Performance Overview', 8, 8, 70, 12, { fontSize: 22, bold: true, color: '#111827' }),
      ...[65, 42, 88, 55, 73, 61].map((height, i) => makeShape('rectangle', 12 + i * 13, 78 - height * 0.58, 8, height * 0.58, {
        background: ['#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i],
        outline: 'transparent',
      })),
      ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => makeText(month, 11 + i * 13, 82, 10, 7, { fontSize: 9, color: '#9ca3af', align: 'center' })),
    ],
  },
  {
    id: 'slide-quote', label: 'Quote', bg: 'linear-gradient(135deg,#1a1a2e,#16213e)',
    elements: [
      makeText('"', 42, 18, 16, 16, { fontSize: 64, color: 'rgba(255,255,255,.2)', align: 'center', fontFamily: 'Playfair Display' }),
      makeText('The best way to predict the future is to create it through bold, AI-driven innovation.', 14, 35, 72, 27, {
        fontSize: 21, italic: true, align: 'center', fontFamily: 'Playfair Display', color: 'rgba(255,255,255,.85)',
      }),
      makeText('— Industry Leader', 25, 68, 50, 8, { fontSize: 14, color: 'rgba(255,255,255,.5)', align: 'center' }),
    ],
  },
  {
    id: 'slide-closing', label: 'Closing', bg: 'linear-gradient(135deg,#0d1310,#1e3a5f)',
    elements: [
      makeText('Thank You', 20, 38, 60, 14, { fontSize: 30, bold: true, align: 'center' }),
      makeText('contact@company.com', 25, 55, 50, 8, { fontSize: 14, color: 'rgba(255,255,255,.6)', align: 'center' }),
    ],
  },
];

function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden border border-white/8">
      <div className="h-36 skeleton-dark" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 rounded-lg skeleton-dark w-4/5" />
        <div className="h-3 rounded-lg skeleton-dark w-3/5" />
      </div>
    </div>
  );
}

function ScrollableToolbar({
  label,
  wrapperClassName,
  scrollClassName,
  children,
}: {
  label: string;
  wrapperClassName: string;
  scrollClassName: string;
  children: ReactNode;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const updateScrollButtons = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;
    setCanScrollLeft(element.scrollLeft > 1);
    setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    updateScrollButtons();
    element.addEventListener('scroll', updateScrollButtons, { passive: true });
    window.addEventListener('resize', updateScrollButtons);
    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(element);
    return () => {
      element.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
      observer.disconnect();
    };
  }, [children, updateScrollButtons]);

  const scroll = (direction: -1 | 1) => {
    const element = scrollRef.current;
    if (!element) return;
    const distance = Math.max(160, element.clientWidth * 0.75);
    element.scrollLeft = Math.min(
      element.scrollWidth - element.clientWidth,
      Math.max(0, element.scrollLeft + direction * distance),
    );
    updateScrollButtons();
  };

  return (
    <div className={`flex w-full min-w-0 items-stretch ${wrapperClassName}`}>
      <button
        type="button"
        aria-label={`Scroll ${label} left`}
        title={`Scroll ${label} left`}
        disabled={!canScrollLeft}
        onClick={() => scroll(-1)}
        className="flex w-8 shrink-0 items-center justify-center text-white/50 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-default disabled:text-white/15"
      >
        <ChevronLeft size={16} />
      </button>
      <div ref={scrollRef} className={`min-w-0 flex-1 overflow-x-auto scrollbar-hide ${scrollClassName}`}>
        {children}
      </div>
      <button
        type="button"
        aria-label={`Scroll ${label} right`}
        title={`Scroll ${label} right`}
        disabled={!canScrollRight}
        onClick={() => scroll(1)}
        className="flex w-8 shrink-0 items-center justify-center text-white/50 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-default disabled:text-white/15"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function SlideCanvas({
  slide, selectedElementId, selectedElementIds, onSelectElement, onUpdateElement, onUpdateElements,
  drawingMode, drawingOutline, onCreateScribble, onBackgroundClick, showGridlines, showGuides, showRulers, proofingLanguage, readOnly,
}: {
  slide: EditorSlide;
  selectedElementId: string | null;
  selectedElementIds: string[];
  onSelectElement: (id: string, additive?: boolean) => void;
  onUpdateElement: (id: string, patch: Partial<SlideElement>) => void;
  onUpdateElements: (changes: { id: string; patch: Partial<SlideElement> }[]) => void;
  drawingMode: boolean;
  drawingOutline: string;
  onCreateScribble: (points: string) => void;
  onBackgroundClick: () => void;
  showGridlines: boolean;
  showGuides: boolean;
  showRulers: boolean;
  proofingLanguage: string;
  readOnly?: boolean;
}) {
  const [previewPoints, setPreviewPoints] = useState('');
  const [previewGeometry, setPreviewGeometry] = useState<Record<string, Partial<SlideElement>>>({});
  const drawingPointsRef = useRef<string[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const getPoint = useCallback((clientX: number, clientY: number) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (!bounds) return null;
    const x = Math.max(0, Math.min(100, ((clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - bounds.top) / bounds.height) * 100));
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }, []);
  const finishDrawing = useCallback((clientX: number, clientY: number) => {
    if (!drawingMode || !drawingPointsRef.current.length) return;
    const point = getPoint(clientX, clientY);
    const points = point ? [...drawingPointsRef.current, point] : drawingPointsRef.current;
    drawingPointsRef.current = [];
    onCreateScribble(points.join(' '));
    setPreviewPoints('');
  }, [drawingMode, getPoint, onCreateScribble]);

  const beginGeometry = (event: ReactPointerEvent<HTMLButtonElement>, mode: 'move' | 'resize' | 'rotate') => {
    event.preventDefault();
    event.stopPropagation();
    const primary = slide.elements.find(element => element.id === selectedElementId);
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (!primary || !bounds) return;
    const targets = mode === 'move'
      ? slide.elements.filter(element => selectedElementIds.includes(element.id) && !element.locked)
      : [primary];
    if (!targets.length || (mode !== 'move' && primary.locked)) return;
    const origins = targets.map(element => ({
      id: element.id, x: element.x, y: element.y, width: element.width, height: element.height, rotation: element.rotation ?? 0,
    }));
    const startX = event.clientX;
    const startY = event.clientY;
    const centerX = bounds.left + ((primary.x + primary.width / 2) / 100) * bounds.width;
    const centerY = bounds.top + ((primary.y + primary.height / 2) / 100) * bounds.height;
    const startAngle = Math.atan2(startY - centerY, startX - centerX) * 180 / Math.PI;
    const getChanges = (clientX: number, clientY: number) => {
      const dx = ((clientX - startX) / bounds.width) * 100;
      const dy = ((clientY - startY) / bounds.height) * 100;
      const angle = Math.atan2(clientY - centerY, clientX - centerX) * 180 / Math.PI - startAngle;
      return origins.map(origin => ({
        id: origin.id,
        patch: mode === 'move'
          ? {
              x: Math.max(0, Math.min(100 - origin.width, origin.x + dx)),
              y: Math.max(0, Math.min(100 - origin.height, origin.y + dy)),
            }
          : mode === 'resize'
            ? {
                width: Math.max(1, Math.min(100 - origin.x, origin.width + dx)),
                height: Math.max(1, Math.min(100 - origin.y, origin.height + dy)),
              }
            : { rotation: (origin.rotation + angle + 360) % 360 },
      }));
    };
    const handleMove = (pointerEvent: globalThis.PointerEvent) => {
      const changes = getChanges(pointerEvent.clientX, pointerEvent.clientY);
      setPreviewGeometry(Object.fromEntries(changes.map(({ id, patch }) => [id, patch])));
    };
    const handleUp = (pointerEvent: globalThis.PointerEvent) => {
      const changes = getChanges(pointerEvent.clientX, pointerEvent.clientY);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      setPreviewGeometry({});
      onUpdateElements(changes);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp, { once: true });
  };

  useEffect(() => {
    const handlePointerUp = (event: globalThis.PointerEvent) => finishDrawing(event.clientX, event.clientY);
    const handleMouseUp = (event: MouseEvent) => finishDrawing(event.clientX, event.clientY);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [finishDrawing]);

  return (
    <div
      ref={canvasRef}
      className="relative w-full h-full overflow-hidden"
      style={{ background: slide.bg, cursor: drawingMode ? 'crosshair' : 'default' }}
      onClick={event => {
        if (event.target === event.currentTarget) onBackgroundClick();
      }}
      onPointerDown={event => {
        if (!drawingMode) return;
        event.preventDefault();
        const point = getPoint(event.clientX, event.clientY);
        drawingPointsRef.current = point ? [point] : [];
        setPreviewPoints(point ?? '');
      }}
      onPointerMove={event => {
        if (drawingMode && drawingPointsRef.current.length) {
          const point = getPoint(event.clientX, event.clientY);
          if (!point) return;
          drawingPointsRef.current.push(point);
          setPreviewPoints(drawingPointsRef.current.join(' '));
        }
      }}
      onPointerUp={event => finishDrawing(event.clientX, event.clientY)}
      onMouseUp={event => finishDrawing(event.clientX, event.clientY)}
      onPointerCancel={() => {
        drawingPointsRef.current = [];
        setPreviewPoints('');
      }}
    >
      {slide.elements.map(element => {
        if (element.hidden) return null;
        const selected = selectedElementIds.includes(element.id) || element.id === selectedElementId;
        const geometry = { ...element, ...previewGeometry[element.id] };
        const position = {
          left: `${geometry.x}%`,
          top: `${geometry.y}%`,
          width: `${geometry.width}%`,
          height: `${geometry.height}%`,
        };
        if (element.type !== 'text') {
          if (element.type === 'line' || element.type === 'arrow') {
            return (
              <div
                key={element.id}
                data-slide-element-id={element.id}
                role="button"
                tabIndex={0}
                aria-label={element.type}
                onClick={event => onSelectElement(element.id, event.shiftKey)}
                className={`absolute cursor-pointer ${drawingMode || element.locked || readOnly ? 'pointer-events-none' : ''} ${selected ? 'ring-2 ring-[#B91C1C]' : ''}`}
                style={{ ...position, transform: `rotate(${geometry.rotation ?? 0}deg)` }}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                  <defs>
                    <marker id={`arrowhead-${element.id}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                      <path d="M0,0 L0,6 L7,3 z" fill={element.outline} />
                    </marker>
                  </defs>
                  <line
                    x1="0" y1={element.type === 'line' ? '50' : '90'}
                    x2="100" y2={element.type === 'line' ? '50' : '10'}
                    stroke={element.outline}
                    strokeWidth="2"
                    markerEnd={element.type === 'arrow' ? `url(#arrowhead-${element.id})` : undefined}
                  />
                </svg>
              </div>
            );
          }
          if (element.type === 'scribble') {
            return (
              <svg
                key={element.id}
                data-slide-element-id={element.id}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={`absolute overflow-visible ${drawingMode || element.locked || readOnly ? 'pointer-events-none' : ''} ${selected ? 'ring-2 ring-[#B91C1C]' : ''}`}
                onClick={event => onSelectElement(element.id, event.shiftKey)}
                style={{ ...position, transform: `rotate(${geometry.rotation ?? 0}deg)` }}
              >
                <polyline points={element.points ?? '0,50 100,50'} fill="none" stroke={element.outline} strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            );
          }
          return (
            <div
              key={element.id}
              data-slide-element-id={element.id}
              role="button"
              tabIndex={0}
              aria-label={element.type}
              onClick={event => onSelectElement(element.id, event.shiftKey)}
              className={`absolute cursor-pointer ${drawingMode || element.locked || readOnly ? 'pointer-events-none' : ''} ${selected ? 'ring-2 ring-[#B91C1C]' : ''}`}
              style={{
                ...position,
                transform: `rotate(${geometry.rotation ?? 0}deg)`,
                background: element.background,
                border: `1px solid ${element.outline}`,
                borderRadius: element.type === 'circle' ? '50%' : element.type === 'rounded' ? '12px' : '2px',
                boxShadow: element.shadow ? '0 4px 14px rgba(0,0,0,.25)' : undefined,
              }}
            />
          );
        }
        return (
          <div
            key={element.id}
            data-slide-element-id={element.id}
            className={`absolute flex p-1 ${drawingMode || element.locked || readOnly ? 'pointer-events-none' : ''} ${selected ? 'ring-2 ring-[#B91C1C] rounded-sm' : 'hover:ring-1 hover:ring-[#B91C1C]/50'}`}
            style={{
              ...position,
              transform: `rotate(${geometry.rotation ?? 0}deg)`,
              alignItems: element.verticalAlign === 'middle' ? 'center' : element.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start',
              paddingLeft: `${4 + (element.indent ?? 0) * 12}px`,
            }}
            onClick={event => onSelectElement(element.id, event.shiftKey)}
          >
            {element.listStyle !== 'none' && element.listStyle && (
              <span className="shrink-0 pr-1" style={{ color: element.color, fontSize: element.fontSize }}>
                {element.listStyle === 'bullet' ? '•' : '1.'}
              </span>
            )}
            <div
              contentEditable={!readOnly && !element.locked}
              suppressContentEditableWarning
              spellCheck
              lang={proofingLanguage}
              onInput={event => onUpdateElement(element.id, { content: event.currentTarget.innerText })}
              onClick={event => {
                event.stopPropagation();
                onSelectElement(element.id, event.shiftKey);
              }}
              className="w-full h-full overflow-hidden outline-none whitespace-pre-wrap break-words"
              style={{
                fontFamily: element.fontFamily,
                fontSize: `${element.fontSize}px`,
                color: element.color,
                fontWeight: element.bold ? 700 : 400,
                fontStyle: element.italic ? 'italic' : 'normal',
                textDecoration: [element.underline ? 'underline' : '', element.strike ? 'line-through' : ''].filter(Boolean).join(' ') || 'none',
                backgroundColor: element.highlight,
                letterSpacing: `${element.letterSpacing ?? 0}px`,
                textTransform: element.textCase === 'none' ? 'none' : element.textCase,
                textAlign: element.align,
                lineHeight: element.lineHeight,
                direction: element.direction,
                columnCount: element.columns,
                textShadow: element.shadow ? '0 2px 6px rgba(0,0,0,.35)' : undefined,
              }}
            >
              {element.content}
            </div>
          </div>
        );
      })}
      {!readOnly && slide.elements.filter(element => selectedElementIds.includes(element.id) && !element.hidden).map(element => (
        <div key={`selection-${element.id}`} className="pointer-events-none absolute border border-[#B91C1C]/70" style={{
          left: `${element.x}%`, top: `${element.y}%`, width: `${element.width}%`, height: `${element.height}%`,
          transform: `rotate(${element.rotation ?? 0}deg)`,
        }}>
          {element.id === selectedElementId && !element.locked && (
            <>
              <button type="button" aria-label="Move selected object(s)" onPointerDown={event => beginGeometry(event, 'move')} className="pointer-events-auto absolute -left-2 -top-2 h-4 w-4 cursor-move rounded-full border border-white bg-[#B91C1C] text-[8px] leading-none text-white">+</button>
              <button type="button" aria-label="Rotate selected object" onPointerDown={event => beginGeometry(event, 'rotate')} className="pointer-events-auto absolute -right-2 -top-2 h-4 w-4 cursor-alias rounded-full border border-white bg-[#B91C1C] text-[8px] leading-none text-white">↻</button>
              <button type="button" aria-label="Resize selected object" onPointerDown={event => beginGeometry(event, 'resize')} className="pointer-events-auto absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm border border-white bg-[#B91C1C]" />
            </>
          )}
        </div>
      ))}
      {showGridlines && <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20" style={{
        backgroundImage: 'linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)',
        backgroundSize: '5% 5%',
      }} />}
      {showGuides && <>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-cyan-300/70" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-cyan-300/70" />
      </>}
      {showRulers && <>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-3 border-b border-white/30 bg-black/10" style={{ backgroundImage: 'repeating-linear-gradient(to right, transparent 0, transparent calc(10% - 1px), rgba(255,255,255,.55) 10%)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-3 border-r border-white/30 bg-black/10" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent calc(10% - 1px), rgba(255,255,255,.55) 10%)' }} />
      </>}
      {previewPoints && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points={previewPoints} fill="none" stroke={drawingOutline} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
}

export default function EditorPage() {
  const navigate = useNavigate();
  const [activeSubTab, setActiveSubTab] = useState<EditorLibraryTab>('My templates');
  const [isCompactEditor, setIsCompactEditor] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [zoom, setZoom] = useState(50);
  const [slides, setSlides] = useState<EditorSlide[]>(createInitialSlides);
  const [selectedElementId, setSelectedElementId] = useState<string | null>('text-12-42-Your Present');
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>(['text-12-42-Your Present']);
  const [undoStack, setUndoStack] = useState<EditorSlide[][]>([]);
  const [redoStack, setRedoStack] = useState<EditorSlide[][]>([]);
  const [clipboardState, setClipboardState] = useState<ClipboardState | null>(null);
  const [painterStyle, setPainterStyle] = useState<Partial<SlideElement> | null>(null);
  const [shapeFill, setShapeFill] = useState('#B91C1C');
  const [shapeOutline, setShapeOutline] = useState('#B91C1C');
  const [designPanelOpen, setDesignPanelOpen] = useState(false);
  const [selectedDesignId, setSelectedDesignId] = useState('midnight');
  const [transitionsPanelOpen, setTransitionsPanelOpen] = useState(false);
  const [drawingMode, setDrawingMode] = useState(false);
  const [editorNotice, setEditorNotice] = useState('');
  const [documentTitle, setDocumentTitle] = useState('Untitled presentation');
  const [comments, setComments] = useState<SlideComment[]>([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [master, setMaster] = useState<SlideMasterSettings>({
    background: '',
    fontFamily: 'Manrope',
    footer: '',
    showPageNumbers: false,
    showDate: false,
  });
  const [selectedLayout, setSelectedLayout] = useState('title-content');
  const [workspacePanel, setWorkspacePanel] = useState<'show' | 'review' | 'view' | 'master' | 'file' | null>(null);
  const [viewMode, setViewMode] = useState<EditorViewMode>('normal');
  const [showRulers, setShowRulers] = useState(false);
  const [showGridlines, setShowGridlines] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [versions, setVersions] = useState<EditorVersion[]>([]);
  const [showPresenter, setShowPresenter] = useState(false);
  const [presenterView, setPresenterView] = useState(false);
  const [presentationScreen, setPresentationScreen] = useState<'normal' | 'black' | 'white'>('normal');
  const [presentationPaused, setPresentationPaused] = useState(false);
  const [rehearsalMode, setRehearsalMode] = useState(false);
  const [rehearsalTimes, setRehearsalTimes] = useState<Record<string, number>>({});
  const [recordingMode, setRecordingMode] = useState<'narration' | 'presentation' | null>(null);
  const [presentationTool, setPresentationTool] = useState<'laser' | 'pen' | 'highlighter' | null>(null);
  const [presentationInk, setPresentationInk] = useState<{ points: string; tool: 'pen' | 'highlighter' }[]>([]);
  const [livePresentationMark, setLivePresentationMark] = useState('');
  const [laserPosition, setLaserPosition] = useState<{ x: number; y: number } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [proofingLanguage, setProofingLanguage] = useState('en-US');
  const [proofingResults, setProofingResults] = useState<string[] | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const presentationFrameRef = useRef<HTMLDivElement>(null);
  const presentationPointsRef = useRef<string[]>([]);
  const recordingRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const rehearsalStartedAtRef = useRef<number | null>(null);
  const transitionTweenRef = useRef<gsap.core.Animation | null>(null);
  const pendingTransitionRef = useRef<PendingSlideTransition | null>(null);
  const activeSlide = slides[selectedSlide];
  const selectedElement = activeSlide?.elements.find(element => element.id === selectedElementId) ?? null;
  const activeTransition = { ...defaultSlideTransition, ...activeSlide?.transition };

  useEffect(() => {
    const compactQuery = window.matchMedia('(max-width: 767px)');
    const updateCompactMode = () => {
      setIsCompactEditor(compactQuery.matches);
      if (!compactQuery.matches) setMobileToolsOpen(false);
    };
    updateCompactMode();
    compactQuery.addEventListener('change', updateCompactMode);
    return () => compactQuery.removeEventListener('change', updateCompactMode);
  }, []);

  const buildDocument = useCallback((): EditorDocument => ({
    version: 1,
    title: documentTitle,
    slides,
    comments,
    master,
  }), [comments, documentTitle, master, slides]);

  const applyDocument = useCallback((document: EditorDocument) => {
    setDocumentTitle(document.title);
    setSlides(document.slides);
    setComments(document.comments);
    setMaster(document.master);
    setSelectedSlide(0);
    const firstElement = document.slides[0]?.elements.find(element => element.type === 'text') ?? document.slides[0]?.elements[0];
    setSelectedElementId(firstElement?.id ?? null);
    setSelectedElementIds(firstElement ? [firstElement.id] : []);
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('nrs-presentation-editor-document');
      if (saved) {
        const document: unknown = JSON.parse(saved);
        if (isEditorDocument(document)) {
          applyDocument(document);
        } else {
          setEditorNotice('Saved presentation data is invalid and was not loaded.');
        }
      }
      const savedVersions = window.localStorage.getItem('nrs-presentation-editor-versions');
      if (savedVersions) {
        const history: unknown = JSON.parse(savedVersions);
        if (Array.isArray(history)) setVersions(history.filter(isEditorVersion).slice(0, 20));
      }
    } catch (error) {
      setEditorNotice(`Could not load the saved presentation: ${error instanceof Error ? error.message : 'unknown storage error'}`);
    } finally {
      setStorageReady(true);
    }
  }, [applyDocument]);

  useEffect(() => {
    if (!storageReady || !autoSave) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem('nrs-presentation-editor-document', JSON.stringify(buildDocument()));
      } catch (error) {
        setEditorNotice(`AutoSave failed: ${error instanceof Error ? error.message : 'browser storage is unavailable'}`);
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [autoSave, buildDocument, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem('nrs-presentation-editor-versions', JSON.stringify(versions));
    } catch (error) {
      setEditorNotice(`Could not save version history: ${error instanceof Error ? error.message : 'browser storage is unavailable'}`);
    }
  }, [storageReady, versions]);

  // Loading effect
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => () => {
    if (recordingRef.current?.state === 'recording') recordingRef.current.stop();
    recordingStreamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  // Animate grid on load
  useEffect(() => {
    if (isLoading || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.tpl-card', { opacity: 0, y: 12, duration: 0.4, stagger: 0.06, ease: 'power2.out' });
    }, gridRef);
    return () => ctx.revert();
  }, [isLoading]);

  const playTransitionSound = useCallback((sound: TransitionSound) => {
    if (sound === 'none') return;
    if (!window.AudioContext) {
      setEditorNotice('Transition sound is not supported by this browser.');
      return;
    }

    const context = new window.AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startTime = context.currentTime;
    const isChime = sound === 'chime';
    oscillator.type = isChime ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(isChime ? 880 : 320, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(isChime ? 660 : 760, startTime + 0.2);
    gain.gain.setValueAtTime(0.035, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => { void context.close(); };

    void context.resume().then(() => {
      oscillator.start();
      oscillator.stop(startTime + 0.22);
    }).catch(() => {
      setEditorNotice('The browser blocked transition audio. Try previewing again after interacting with the page.');
      void context.close();
    });
  }, []);

  const changeSlide = useCallback((idx: number) => {
    if (idx === selectedSlide || idx < 0 || idx >= slides.length) return;
    if (showPresenter && rehearsalMode && rehearsalStartedAtRef.current !== null) {
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - rehearsalStartedAtRef.current) / 1000));
      setRehearsalTimes(current => ({ ...current, [slides[selectedSlide].id]: elapsedSeconds }));
      rehearsalStartedAtRef.current = Date.now();
    }
    const frame = slideRef.current;
    const sourceSlide = slides[selectedSlide];
    const transition = { ...defaultSlideTransition, ...sourceSlide?.transition };
    transitionTweenRef.current?.kill();
    pendingTransitionRef.current = null;
    if (frame) clearTransitionStyles(frame);

    if (!frame || transition.type === 'none') {
      setSelectedSlide(idx);
      const firstElement = slides[idx]?.elements.find(element => element.type === 'text') ?? slides[idx]?.elements[0];
      setSelectedElementId(firstElement?.id ?? null);
      setSelectedElementIds(firstElement ? [firstElement.id] : []);
      return;
    }

    playTransitionSound(transition.sound);
    transitionTweenRef.current = animateSlideOut(frame, transition, transition.duration / 2, () => {
      transitionTweenRef.current = null;
      pendingTransitionRef.current = {
        transition: { ...transition, duration: transition.duration / 2 },
        sourceSlide,
      };
      setSelectedSlide(idx);
      const firstElement = slides[idx]?.elements.find(element => element.type === 'text') ?? slides[idx]?.elements[0];
      setSelectedElementId(firstElement?.id ?? null);
      setSelectedElementIds(firstElement ? [firstElement.id] : []);
    });
  }, [playTransitionSound, rehearsalMode, selectedSlide, showPresenter, slides]);

  useEffect(() => {
    const pending = pendingTransitionRef.current;
    const frame = slideRef.current;
    if (!pending || !frame) return;
    pendingTransitionRef.current = null;
    const onComplete = () => { transitionTweenRef.current = null; };
    transitionTweenRef.current = pending.transition.type === 'morph' && slides[selectedSlide]
      ? animateMorphElements(frame, pending.sourceSlide, slides[selectedSlide], pending.transition.duration, onComplete)
      : animateSlideIn(frame, pending.transition, pending.transition.duration, onComplete);
  }, [selectedSlide, slides]);

  useEffect(() => {
    if (!activeTransition.advanceAfter || selectedSlide >= slides.length - 1) return;
    if (showPresenter && presentationPaused) return;
    const timer = window.setTimeout(
      () => changeSlide(selectedSlide + 1),
      activeTransition.advanceAfter * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [activeTransition.advanceAfter, changeSlide, presentationPaused, selectedSlide, showPresenter, slides.length]);

  const commitSlides = (nextSlides: EditorSlide[]) => {
    setUndoStack(stack => [...stack.slice(-49), slides]);
    setRedoStack([]);
    setSlides(nextSlides);
  };

  const updateElement = (id: string, patch: Partial<SlideElement>) => {
    const nextSlides = slides.map((slide, index) => index !== selectedSlide ? slide : {
      ...slide,
      elements: slide.elements.map(element => element.id === id ? { ...element, ...patch } : element),
    });
    commitSlides(nextSlides);
  };

  const updateElements = (changes: { id: string; patch: Partial<SlideElement> }[]) => {
    if (!changes.length) return;
    const patches = new Map(changes.map(change => [change.id, change.patch]));
    commitSlides(slides.map((slide, index) => index !== selectedSlide ? slide : {
      ...slide,
      elements: slide.elements.map(element => {
        const patch = patches.get(element.id);
        return patch ? { ...element, ...patch } : element;
      }),
    }));
  };

  const selectElement = (id: string, additive = false) => {
    if (painterStyle && id !== selectedElementId) {
      updateElement(id, painterStyle);
      setPainterStyle(null);
      setEditorNotice('Formatting applied.');
      return;
    }
    const element = activeSlide?.elements.find(item => item.id === id);
    if (additive) {
      const isSelected = selectedElementIds.includes(id);
      const next = isSelected
        ? selectedElementIds.filter(selectedId => selectedId !== id)
        : [...selectedElementIds, id];
      setSelectedElementIds(next);
      setSelectedElementId(isSelected && selectedElementId === id ? next[next.length - 1] ?? null : id);
    } else if (element?.groupId) {
      setSelectedElementIds(activeSlide.elements.filter(item => item.groupId === element.groupId).map(item => item.id));
      setSelectedElementId(id);
    } else {
      setSelectedElementIds([id]);
      setSelectedElementId(id);
    }
  };

  const insertElement = (element: SlideElement) => {
    const nextSlides = slides.map((slide, index) => index === selectedSlide
      ? { ...slide, elements: [...slide.elements, element] }
      : slide);
    commitSlides(nextSlides);
    setSelectedElementId(element.id);
    setSelectedElementIds([element.id]);
  };

  const changeSelected = (patch: Partial<SlideElement>) => {
    if (selectedElement) updateElement(selectedElement.id, patch);
  };

  const changeSelectedDimension = (dimension: 'x' | 'y' | 'width' | 'height', value: number) => {
    if (!selectedElement || !Number.isFinite(value)) return;
    const min = dimension === 'width' || dimension === 'height' ? 1 : 0;
    const max = dimension === 'x'
      ? 100 - selectedElement.width
      : dimension === 'y'
        ? 100 - selectedElement.height
        : dimension === 'width'
          ? 100 - selectedElement.x
          : 100 - selectedElement.y;
    changeSelected({ [dimension]: Math.min(max, Math.max(min, value)) });
  };

  const undo = () => {
    if (!undoStack.length) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(stack => [...stack, slides]);
    setUndoStack(stack => stack.slice(0, -1));
    setSlides(previous);
  };

  const redo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack(stack => [...stack, slides]);
    setRedoStack(stack => stack.slice(0, -1));
    setSlides(next);
  };

  const copySelection = async (cut = false) => {
    const selection = activeSlide.elements.filter(element => selectedElementIds.includes(element.id));
    if (!selection.length && selectedElement) selection.push(selectedElement);
    if (!selection.length) return;
    const elements = selection.map(element => ({ ...element }));
    setClipboardState({
      type: elements.length > 1 ? 'group' : elements[0].type === 'text' ? 'text' : 'shape',
      elements,
    });
    if (cut) {
      const selectedIds = new Set(elements.map(element => element.id));
      commitSlides(slides.map((slide, index) => index === selectedSlide
        ? { ...slide, elements: slide.elements.filter(item => !selectedIds.has(item.id)) }
        : slide));
      setSelectedElementId(null);
      setSelectedElementIds([]);
    }
    if (elements.length === 1 && elements[0].type === 'text' && elements[0].content && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(elements[0].content);
        setEditorNotice(cut ? 'Cut to editor and system clipboard.' : 'Copied to editor and system clipboard.');
      } catch {
        setEditorNotice(cut ? 'Cut to editor clipboard. Browser clipboard permission was denied.' : 'Copied to editor clipboard. Browser clipboard permission was denied.');
      }
    } else {
      setEditorNotice(cut ? 'Cut to editor clipboard.' : 'Copied to editor clipboard.');
    }
  };

  const pasteSelection = async () => {
    if (clipboardState?.elements.length) {
      const groupMap = new Map<string, string>();
      clipboardState.elements.forEach(element => {
        if (element.groupId && !groupMap.has(element.groupId)) groupMap.set(element.groupId, crypto.randomUUID());
      });
      const pasted = clipboardState.elements.map(element => ({
        ...element,
        id: crypto.randomUUID(),
        x: Math.min(100 - element.width, element.x + 3),
        y: Math.min(100 - element.height, element.y + 3),
        groupId: element.groupId ? groupMap.get(element.groupId) : undefined,
      }));
      commitSlides(slides.map((slide, index) => index === selectedSlide
        ? { ...slide, elements: [...slide.elements, ...pasted] }
        : slide));
      setSelectedElementId(pasted[0].id);
      setSelectedElementIds(pasted.map(element => element.id));
      setEditorNotice('Pasted object onto the current slide.');
      return;
    }
    if (navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          insertElement(makeText(text, 20, 40, 60, 16, { id: crypto.randomUUID(), color: '#ffffff' }));
          setEditorNotice('Pasted text from system clipboard.');
        } else {
          setEditorNotice('The system clipboard is empty.');
        }
      } catch {
        setEditorNotice('Browser clipboard permission was denied.');
      }
    } else {
      setEditorNotice('System clipboard access is unavailable in this browser.');
    }
  };

  const removeSelection = () => {
    if (!selectedElementIds.length && !selectedElement) return;
    const selectedIds = new Set(selectedElementIds.length ? selectedElementIds : selectedElement ? [selectedElement.id] : []);
    commitSlides(slides.map((slide, index) => index === selectedSlide
      ? { ...slide, elements: slide.elements.filter(element => !selectedIds.has(element.id)) }
      : slide));
    setSelectedElementId(null);
    setSelectedElementIds([]);
  };

  const addTextBox = () => insertElement(makeText('Add your text', 30, 38, 40, 18, {
    id: crypto.randomUUID(), fontSize: 20, color: '#ffffff',
  }));

  const addShape = (type: SlideElementType) => insertElement(makeShape(type, 38, 36, 24, 24, {
    id: crypto.randomUUID(),
    background: type === 'line' || type === 'arrow' ? 'transparent' : shapeFill,
    outline: shapeOutline,
  }));

  const applyDesign = (preset: DesignPreset, applyToAll = false) => {
    const themedSlides = slides.map((slide, index) => {
      if (!applyToAll && index !== selectedSlide) return slide;
      return {
        ...slide,
        bg: preset.background,
        elements: slide.elements.map(element => {
          if (element.type === 'text') {
            const isSecondaryText = (element.fontSize ?? 20) <= 14 && !element.bold;
            return {
              ...element,
              color: isSecondaryText ? preset.mutedForeground : preset.foreground,
              fontFamily: preset.fontFamily,
            };
          }
          return {
            ...element,
            background: element.background === '#B91C1C' ? preset.accent : element.background,
            outline: element.outline === '#B91C1C' ? preset.accent : element.outline,
          };
        }),
      };
    });
    commitSlides(themedSlides);
    setSelectedDesignId(preset.id);
    setShapeFill(preset.accent);
    setShapeOutline(preset.accent);
    setEditorNotice(`${preset.name} design applied to ${applyToAll ? 'all slides' : 'the current slide'}.`);
  };

  const updateSlideBackground = (background: string) => {
    commitSlides(slides.map((slide, index) => index === selectedSlide ? { ...slide, bg: background } : slide));
    setEditorNotice('Background color updated for the current slide.');
  };

  const updateSlideNotes = (notes: string) => {
    commitSlides(slides.map((slide, index) => index === selectedSlide ? { ...slide, notes } : slide));
  };

  const moveSlide = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= slides.length || fromIndex === toIndex) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    commitSlides(reordered);
    setSelectedSlide(toIndex);
  };

  const createNewPresentation = () => {
    if (!window.confirm('Create a new presentation? Unsaved changes in this browser may be replaced.')) return;
    const newSlides = createInitialSlides();
    setDocumentTitle('Untitled presentation');
    setSlides(newSlides);
    setComments([]);
    setMaster({ background: '', fontFamily: 'Manrope', footer: '', showPageNumbers: false, showDate: false });
    setSelectedSlide(0);
    setSelectedElementId(newSlides[0]?.elements[1]?.id ?? null);
    setSelectedElementIds(newSlides[0]?.elements[1]?.id ? [newSlides[0].elements[1].id] : []);
    setUndoStack([]);
    setRedoStack([]);
    setEditorNotice('New presentation created.');
  };

  const sharePresentation = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: documentTitle, text: 'Open this presentation in NRS Presentation Builder.', url });
        setEditorNotice('Presentation link shared. The file itself remains stored in this browser unless exported.');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setEditorNotice('Presentation URL copied. The file itself is not synchronized to other users.');
      } else {
        setEditorNotice(`Share this page URL manually: ${url}`);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setEditorNotice(`Sharing failed: ${error instanceof Error ? error.message : 'share action could not be completed'}`);
    }
  };

  const printPresentation = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setEditorNotice('Printing was blocked by the browser. Allow pop-ups and try again.');
      return;
    }
    const title = printWindow.document.createElement('title');
    title.textContent = documentTitle;
    printWindow.document.head.append(title);
    const style = printWindow.document.createElement('style');
    style.textContent = '@page{size:landscape;margin:0}body{margin:0;font-family:Arial,sans-serif}.slide{position:relative;width:100vw;height:100vh;overflow:hidden;page-break-after:always}.element{position:absolute;box-sizing:border-box;overflow:hidden;white-space:pre-wrap;word-break:break-word}';
    printWindow.document.head.append(style);
    slides.forEach(sourceSlide => {
      const sheet = printWindow.document.createElement('section');
      sheet.className = 'slide';
      sheet.style.background = sourceSlide.bg;
      sourceSlide.elements.filter(element => !element.hidden).forEach(element => {
        const node = printWindow.document.createElement('div');
        node.className = 'element';
        node.style.left = `${element.x}%`;
        node.style.top = `${element.y}%`;
        node.style.width = `${element.width}%`;
        node.style.height = `${element.height}%`;
        node.style.transform = `rotate(${element.rotation ?? 0}deg)`;
        if (element.type === 'text') {
          node.textContent = element.content ?? '';
          node.style.fontFamily = element.fontFamily ?? 'Arial';
          node.style.fontSize = `${element.fontSize ?? 20}px`;
          node.style.color = element.color ?? '#111827';
          node.style.fontWeight = element.bold ? 'bold' : 'normal';
          node.style.fontStyle = element.italic ? 'italic' : 'normal';
          node.style.textAlign = element.align === 'justify' ? 'justify' : element.align ?? 'left';
          node.style.textDecoration = [element.underline ? 'underline' : '', element.strike ? 'line-through' : ''].filter(Boolean).join(' ');
          node.style.backgroundColor = element.highlight ?? 'transparent';
          node.style.lineHeight = String(element.lineHeight ?? 1.3);
          node.style.display = 'flex';
          node.style.alignItems = element.verticalAlign === 'middle' ? 'center' : element.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start';
        } else {
          node.style.background = element.background ?? 'transparent';
          node.style.border = `1px solid ${element.outline ?? '#111827'}`;
          node.style.borderRadius = element.type === 'circle' ? '50%' : element.type === 'rounded' ? '12px' : '0';
          if (element.type === 'line' || element.type === 'arrow') {
            node.style.height = '0';
            node.style.border = '0';
            node.style.borderTop = `2px solid ${element.outline ?? '#111827'}`;
          }
        }
        sheet.append(node);
      });
      printWindow.document.body.append(sheet);
    });
    printWindow.focus();
    printWindow.print();
  };

  const updateTransition = (patch: Partial<SlideTransition>) => {
    const transition = { ...activeTransition, ...patch };
    commitSlides(slides.map((slide, index) => index === selectedSlide ? { ...slide, transition } : slide));
  };

  const applyTransitionToAll = () => {
    commitSlides(slides.map(slide => ({ ...slide, transition: { ...activeTransition } })));
    setEditorNotice('Transition settings applied to all slides.');
  };

  const previewTransition = () => {
    const frame = slideRef.current;
    if (!frame) return;
    transitionTweenRef.current?.kill();
    clearTransitionStyles(frame);
    if (activeTransition.type === 'none') {
      setEditorNotice('This slide has no transition effect to preview.');
      return;
    }

    playTransitionSound(activeTransition.sound);
    transitionTweenRef.current = animateSlideOut(frame, activeTransition, activeTransition.duration / 2, () => {
      const onComplete = () => {
        transitionTweenRef.current = null;
        setEditorNotice(`${activeTransition.type} transition preview complete.`);
      };
      transitionTweenRef.current = activeTransition.type === 'morph'
        ? animateMorphElements(frame, activeSlide, activeSlide, activeTransition.duration / 2, onComplete)
        : animateSlideIn(frame, activeTransition, activeTransition.duration / 2, onComplete);
    });
  };

  const savePresentation = () => {
    try {
      const document = buildDocument();
      window.localStorage.setItem('nrs-presentation-editor-document', JSON.stringify(document));
      setVersions(current => [{
        id: crypto.randomUUID(),
        label: `Saved ${new Date().toLocaleString()}`,
        createdAt: new Date().toISOString(),
        document,
      }, ...current].slice(0, 20));
      setEditorNotice('Presentation saved in this browser. Use Save As to download a portable document.');
    } catch (error) {
      setEditorNotice(`Save failed: ${error instanceof Error ? error.message : 'browser storage is unavailable'}`);
    }
  };

  const saveAs = () => {
    try {
      const blob = new Blob([JSON.stringify(buildDocument(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = `${documentTitle.trim().replace(/[<>:"/\\|?*]+/g, '-').replace(/\s+/g, '-') || 'presentation'}.nrs.json`;
      link.click();
      URL.revokeObjectURL(url);
      setEditorNotice('Presentation downloaded as an editable NRS document.');
    } catch (error) {
      setEditorNotice(`Save As failed: ${error instanceof Error ? error.message : 'download could not be created'}`);
    }
  };

  const importPresentation = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const document: unknown = JSON.parse(await file.text());
      if (!isEditorDocument(document)) {
        setEditorNotice('This file is not a supported NRS presentation document.');
        return;
      }
      applyDocument(document);
      setEditorNotice(`Opened "${document.title}".`);
    } catch (error) {
      setEditorNotice(`Could not open presentation: ${error instanceof Error ? error.message : 'invalid file'}`);
    }
  };

  const exportPowerPoint = async () => {
    try {
      const PptxGenJS = (await import('pptxgenjs')).default;
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_WIDE';
      pptx.author = 'NRS Presentation Builder';
      pptx.subject = documentTitle;
      pptx.title = documentTitle;
      slides.forEach(sourceSlide => {
        const slide = pptx.addSlide();
        if (sourceSlide.bg.startsWith('#')) slide.background = { color: sourceSlide.bg.slice(1) };
        sourceSlide.elements.filter(element => !element.hidden).forEach(element => {
          const box = {
            x: element.x * 13.333 / 100,
            y: element.y * 7.5 / 100,
            w: element.width * 13.333 / 100,
            h: element.height * 7.5 / 100,
            rotate: element.rotation ?? 0,
          };
          if (element.type === 'text') {
            slide.addText(element.content ?? '', {
              ...box,
              fontFace: element.fontFamily ?? 'Arial',
              fontSize: Math.max(6, (element.fontSize ?? 20) * 0.75),
              color: pptxHexColor(element.color, 'FFFFFF'),
              bold: element.bold,
              italic: element.italic,
              underline: element.underline ? { style: 'sng' } : undefined,
              strike: element.strike,
              align: element.align === 'justify' ? 'justify' : element.align ?? 'left',
              valign: element.verticalAlign ?? 'top',
              margin: 0,
              breakLine: false,
              charSpacing: element.letterSpacing ?? 0,
            });
            return;
          }
          const shapeType = element.type === 'circle' ? pptx.ShapeType.ellipse
            : element.type === 'rounded' ? pptx.ShapeType.roundRect
              : element.type === 'line' || element.type === 'arrow' ? pptx.ShapeType.line
                : element.type === 'scribble' ? null : pptx.ShapeType.rect;
          if (!shapeType) return;
          slide.addShape(shapeType, {
            ...box,
            fill: { color: pptxHexColor(element.background, 'FFFFFF'), transparency: element.background === 'transparent' ? 100 : 0 },
            line: { color: pptxHexColor(element.outline, '000000'), transparency: element.outline === 'transparent' ? 100 : 0 },
            ...(element.type === 'arrow' ? { endArrowType: 'triangle' as const } : {}),
          });
        });
        if (sourceSlide.notes) slide.addNotes(sourceSlide.notes);
      });
      await pptx.writeFile({ fileName: `${documentTitle.trim().replace(/[<>:"/\\|?*]+/g, '-').replace(/\s+/g, '-') || 'presentation'}.pptx` });
      setEditorNotice('PowerPoint file exported.');
    } catch (error) {
      setEditorNotice(`PowerPoint export failed: ${error instanceof Error ? error.message : 'export could not be completed'}`);
    }
  };

  const saveVersion = () => {
    const document = buildDocument();
    setVersions(current => [{
      id: crypto.randomUUID(),
      label: `Snapshot ${new Date().toLocaleString()}`,
      createdAt: new Date().toISOString(),
      document,
    }, ...current].slice(0, 20));
    setEditorNotice('Version snapshot created in this session.');
  };

  const restoreVersion = (version: EditorVersion) => {
    applyDocument(version.document);
    setEditorNotice(`Restored "${version.label}".`);
  };

  const addComment = () => {
    const text = commentDraft.trim();
    if (!text || !activeSlide) return;
    setComments(current => [...current, {
      id: crypto.randomUUID(),
      slideId: activeSlide.id,
      elementId: selectedElementId ?? undefined,
      author: 'You',
      text,
      createdAt: new Date().toISOString(),
      resolved: false,
      replies: [],
    }]);
    setCommentDraft('');
  };

  const replyToComment = (commentId: string) => {
    const text = replyDrafts[commentId]?.trim();
    if (!text) return;
    setComments(current => current.map(comment => comment.id !== commentId ? comment : {
      ...comment,
      replies: [...comment.replies, {
        id: crypto.randomUUID(),
        author: 'You',
        text,
        createdAt: new Date().toISOString(),
      }],
    }));
    setReplyDrafts(current => ({ ...current, [commentId]: '' }));
  };

  const checkAccessibility = () => {
    const findings = slides.flatMap((slide, slideIndex) => slide.elements
      .filter(element => element.type === 'text')
      .flatMap(element => {
        const issues: string[] = [];
        if (!element.content?.trim()) issues.push(`Slide ${slideIndex + 1}: text object has no content.`);
        if ((element.fontSize ?? 20) < 12) issues.push(`Slide ${slideIndex + 1}: "${element.content?.slice(0, 24) || 'Text'}" uses text smaller than 12 px.`);
        return issues;
      }));
    setProofingResults(findings.length ? findings : ['No empty or undersized text objects were found.']);
  };

  const applyMasterToSlides = () => {
    const dateLabel = new Date().toLocaleDateString();
    commitSlides(slides.map((slide, index) => {
      const elements = slide.elements.filter(element => !element.id.startsWith(`master-${slide.id}-`));
      if (master.footer.trim()) elements.push(makeText(master.footer, 5, 92, 75, 5, {
        id: `master-${slide.id}-footer`, fontSize: 9, color: '#6b7280', fontFamily: master.fontFamily,
      }));
      if (master.showPageNumbers) elements.push(makeText(`${index + 1}`, 91, 92, 5, 5, {
        id: `master-${slide.id}-page`, fontSize: 9, color: '#6b7280', fontFamily: master.fontFamily, align: 'right',
      }));
      if (master.showDate) elements.push(makeText(dateLabel, 78, 92, 12, 5, {
        id: `master-${slide.id}-date`, fontSize: 9, color: '#6b7280', fontFamily: master.fontFamily, align: 'right',
      }));
      return {
        ...slide,
        bg: master.background || slide.bg,
        elements: elements.map(element => element.type === 'text' && !element.id.startsWith(`master-${slide.id}-`)
          ? { ...element, fontFamily: master.fontFamily }
          : element),
      };
    }));
    setEditorNotice('Master background, typography, and enabled placeholders applied to all slides.');
  };

  const groupSelection = () => {
    if (selectedElementIds.length < 2) return;
    const groupId = crypto.randomUUID();
    updateElements(selectedElementIds.map(id => ({ id, patch: { groupId } })));
    setEditorNotice(`${selectedElementIds.length} objects grouped.`);
  };

  const ungroupSelection = () => {
    updateElements(selectedElementIds.map(id => ({ id, patch: { groupId: undefined } })));
    setEditorNotice('Selected objects ungrouped.');
  };

  const alignSelection = (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const selected = activeSlide.elements.filter(element => selectedElementIds.includes(element.id));
    if (selected.length < 2) return;
    const left = Math.min(...selected.map(element => element.x));
    const right = Math.max(...selected.map(element => element.x + element.width));
    const top = Math.min(...selected.map(element => element.y));
    const bottom = Math.max(...selected.map(element => element.y + element.height));
    updateElements(selected.map(element => ({
      id: element.id,
      patch: alignment === 'left' ? { x: left }
        : alignment === 'center' ? { x: (left + right) / 2 - element.width / 2 }
          : alignment === 'right' ? { x: right - element.width }
            : alignment === 'top' ? { y: top }
              : alignment === 'middle' ? { y: (top + bottom) / 2 - element.height / 2 }
                : { y: bottom - element.height },
    })));
  };

  const distributeSelection = (axis: 'horizontal' | 'vertical') => {
    const selected = activeSlide.elements
      .filter(element => selectedElementIds.includes(element.id))
      .sort((a, b) => axis === 'horizontal' ? a.x - b.x : a.y - b.y);
    if (selected.length < 3) return;
    const start = axis === 'horizontal' ? selected[0].x : selected[0].y;
    const last = selected[selected.length - 1];
    const end = axis === 'horizontal' ? last.x + last.width : last.y + last.height;
    const totalSize = selected.reduce((total, element) => total + (axis === 'horizontal' ? element.width : element.height), 0);
    const gap = (end - start - totalSize) / (selected.length - 1);
    let cursor = start;
    updateElements(selected.map(element => {
      const patch = axis === 'horizontal' ? { x: cursor } : { y: cursor };
      cursor += (axis === 'horizontal' ? element.width : element.height) + gap;
      return { id: element.id, patch };
    }));
  };

  const reorderSelection = (direction: 'front' | 'back' | 'forward' | 'backward') => {
    const selectedIds = new Set(selectedElementIds);
    commitSlides(slides.map((slide, index) => {
      if (index !== selectedSlide) return slide;
      const selected = slide.elements.filter(element => selectedIds.has(element.id));
      const remaining = slide.elements.filter(element => !selectedIds.has(element.id));
      if (direction === 'front') return { ...slide, elements: [...remaining, ...selected] };
      if (direction === 'back') return { ...slide, elements: [...selected, ...remaining] };
      const elements = [...slide.elements];
      selectedIds.forEach(id => {
        const current = elements.findIndex(element => element.id === id);
        const target = direction === 'forward' ? Math.min(elements.length - 1, current + 1) : Math.max(0, current - 1);
        if (current >= 0 && current !== target) [elements[current], elements[target]] = [elements[target], elements[current]];
      });
      return { ...slide, elements };
    }));
  };

  const startPresentation = async (fromCurrent = true, presenter = false, rehearse = false) => {
    if (!fromCurrent) {
      setSelectedSlide(0);
      const firstElement = slides[0]?.elements.find(element => element.type === 'text') ?? slides[0]?.elements[0];
      setSelectedElementId(firstElement?.id ?? null);
      setSelectedElementIds(firstElement ? [firstElement.id] : []);
    }
    setShowPresenter(true);
    setPresenterView(presenter);
    setPresentationPaused(false);
    setRehearsalMode(rehearse);
    setRehearsalTimes({});
    rehearsalStartedAtRef.current = Date.now();
    setPresentationScreen('normal');
    setPresentationInk([]);
    setPresentationTool(null);
    setWorkspacePanel(null);
    if (presenter) setEditorNotice('Presenter View is active. Notes and timing remain private in this browser.');
    try {
      if (!window.document.fullscreenElement) await window.document.documentElement.requestFullscreen();
    } catch (error) {
      setEditorNotice(`Presentation started without fullscreen: ${error instanceof Error ? error.message : 'fullscreen permission was denied'}`);
    }
  };

  const endPresentation = () => {
    if (rehearsalMode && Object.keys(rehearsalTimes).length) {
      commitSlides(slides.map(slide => {
        const duration = rehearsalTimes[slide.id];
        return duration ? {
          ...slide,
          transition: { ...defaultSlideTransition, ...slide.transition, advanceAfter: duration },
        } : slide;
      }));
      setEditorNotice('Rehearsal timings applied to slides you advanced from.');
    }
    setShowPresenter(false);
    setPresenterView(false);
    setRehearsalMode(false);
    rehearsalStartedAtRef.current = null;
    setPresentationScreen('normal');
    if (window.document.fullscreenElement) void window.document.exitFullscreen();
  };

  const toggleRecording = async (mode: 'narration' | 'presentation' = 'narration') => {
    if (recordingRef.current?.state === 'recording') {
      recordingRef.current.stop();
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined'
      || (mode === 'presentation' && !navigator.mediaDevices.getDisplayMedia)
      || (mode === 'narration' && !navigator.mediaDevices.getUserMedia)) {
      setEditorNotice(`${mode === 'presentation' ? 'Presentation' : 'Audio'} recording is not supported by this browser.`);
      return;
    }
    try {
      const stream = mode === 'presentation'
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ audio: true });
      recordingStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recordingChunksRef.current = [];
      recorder.ondataavailable = event => {
        if (event.data.size) recordingChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordingChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = mode === 'presentation' ? 'presentation-recording.webm' : 'presentation-narration.webm';
        link.click();
        URL.revokeObjectURL(url);
        stream.getTracks().forEach(track => track.stop());
        recordingStreamRef.current = null;
        recordingRef.current = null;
        setRecordingMode(null);
        setEditorNotice(`${mode === 'presentation' ? 'Presentation' : 'Narration'} recording downloaded.`);
      };
      recorder.start();
      recordingRef.current = recorder;
      setIsRecording(true);
      setRecordingMode(mode);
      setEditorNotice(`Recording ${mode === 'presentation' ? 'presentation screen' : 'narration'}. Select Stop recording to download.`);
    } catch (error) {
      setEditorNotice(`Could not start recording: ${error instanceof Error ? error.message : 'microphone permission was denied'}`);
    }
  };

  const createScribble = (points: string) => {
    const element = makeShape('scribble', 0, 0, 100, 100, {
      id: crypto.randomUUID(),
      points,
      outline: shapeOutline,
    });
    insertElement(element);
    setDrawingMode(false);
  };

  const addSlide = () => {
    const newSlide: EditorSlide = {
      id: crypto.randomUUID(),
      label: `Slide ${slides.length + 1}`,
      bg: '#ffffff',
      elements: [
        makeText('New slide title', 10, 12, 80, 14, { id: crypto.randomUUID(), fontSize: 28, bold: true, color: '#111827' }),
        makeText('Add your content here', 10, 34, 80, 24, { id: crypto.randomUUID(), fontSize: 16, color: '#4b5563', verticalAlign: 'top' }),
      ],
    };
    commitSlides([...slides, newSlide]);
    setSelectedSlide(slides.length);
    setSelectedElementId(newSlide.elements[0].id);
    setSelectedElementIds([newSlide.elements[0].id]);
  };

  const addSlideWithLayout = () => {
    const makeLayoutText = (content: string, x: number, y: number, width: number, height: number, options: Partial<SlideElement> = {}) => (
      makeText(content, x, y, width, height, { id: crypto.randomUUID(), ...options })
    );
    const makeLayoutShape = (type: SlideElementType, x: number, y: number, width: number, height: number, options: Partial<SlideElement> = {}) => (
      makeShape(type, x, y, width, height, { id: crypto.randomUUID(), ...options })
    );
    const layoutElements: Record<string, SlideElement[]> = {
      title: [makeLayoutText('Presentation title', 12, 38, 76, 16, { fontSize: 32, bold: true, align: 'center', color: '#111827' })],
      'title-content': [
        makeLayoutText('Slide title', 8, 10, 84, 12, { fontSize: 26, bold: true, color: '#111827' }),
        makeLayoutText('Add your content here', 10, 30, 78, 45, { fontSize: 16, color: '#4b5563', verticalAlign: 'top' }),
      ],
      'two-columns': [
        makeLayoutText('Two-column title', 8, 8, 84, 12, { fontSize: 24, bold: true, color: '#111827' }),
        makeLayoutText('Left column content', 8, 28, 38, 50, { fontSize: 15, color: '#4b5563', verticalAlign: 'top' }),
        makeLayoutText('Right column content', 54, 28, 38, 50, { fontSize: 15, color: '#4b5563', verticalAlign: 'top' }),
      ],
      'section-divider': [makeLayoutText('Section title', 10, 40, 80, 16, { fontSize: 30, bold: true, align: 'center', color: '#111827' })],
      quote: [
        makeLayoutText('“', 42, 18, 16, 16, { fontSize: 60, color: '#9ca3af', align: 'center' }),
        makeLayoutText('Add a quote', 14, 36, 72, 24, { fontSize: 22, italic: true, align: 'center', color: '#1f2937' }),
        makeLayoutText('— Attribution', 25, 68, 50, 8, { fontSize: 14, align: 'center', color: '#6b7280' }),
      ],
      'image-caption': [
        makeLayoutShape('rounded', 8, 12, 52, 70, { background: '#e5e7eb', outline: '#d1d5db' }),
        makeLayoutText('Image placeholder', 10, 42, 48, 10, { fontSize: 14, align: 'center', color: '#6b7280' }),
        makeLayoutText('Image caption', 65, 34, 28, 24, { fontSize: 19, bold: true, color: '#111827' }),
      ],
      data: [
        makeLayoutText('Data overview', 8, 8, 84, 12, { fontSize: 24, bold: true, color: '#111827' }),
        ...[48, 72, 60, 86].map((height, index) => makeLayoutShape('rectangle', 20 + index * 16, 78 - height * 0.6, 9, height * 0.6, {
          background: ['#2563eb', '#7c3aed', '#10b981', '#f59e0b'][index], outline: 'transparent',
        })),
      ],
      closing: [makeLayoutText('Thank you', 16, 36, 68, 18, { fontSize: 30, bold: true, align: 'center', color: '#111827' })],
    };
    const newSlide: EditorSlide = {
      id: crypto.randomUUID(),
      label: `${selectedLayout.replace('-', ' ')} ${slides.length + 1}`,
      bg: '#ffffff',
      elements: layoutElements[selectedLayout] ?? layoutElements['title-content'],
    };
    commitSlides([...slides, newSlide]);
    setSelectedSlide(slides.length);
    setSelectedElementId(newSlide.elements[0]?.id ?? null);
    setSelectedElementIds(newSlide.elements[0] ? [newSlide.elements[0].id] : []);
    setViewMode('normal');
  };

  const applyFormatPainter = () => {
    if (!selectedElement) return;
    const { type: _type, id: _id, x: _x, y: _y, width: _width, height: _height, content: _content, points: _points, ...style } = selectedElement;
    setPainterStyle(style);
    setEditorNotice('Format Painter active. Select a different object to apply formatting.');
  };

  const clearFormatting = () => {
    if (!selectedElement) return;
    changeSelected({
      fontFamily: 'Manrope', fontSize: 20, color: '#ffffff',
      bold: false, italic: false, underline: false, strike: false,
      highlight: 'transparent', letterSpacing: 0, textCase: 'none',
      align: 'left', lineHeight: 1.3, indent: 0, direction: 'ltr',
      verticalAlign: 'middle', columns: 1, listStyle: 'none', shadow: false,
    });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const isEditingText = target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'));
      const key = event.key.toLowerCase();
      if (showPresenter) {
        if (key === 'escape') {
          endPresentation();
        } else if (key === 'arrowright' || key === ' ' || key === 'pagedown') {
          event.preventDefault();
          if (!presentationPaused) changeSlide(selectedSlide + 1);
        } else if (key === 'arrowleft' || key === 'pageup') {
          event.preventDefault();
          if (!presentationPaused) changeSlide(selectedSlide - 1);
        } else if (key === 'b') {
          setPresentationScreen(screen => screen === 'black' ? 'normal' : 'black');
        } else if (key === 'w') {
          setPresentationScreen(screen => screen === 'white' ? 'normal' : 'white');
        } else if (key === 'p') {
          setPresentationPaused(paused => !paused);
        }
        return;
      }
      if (key === 'f5' && !isEditingText) {
        event.preventDefault();
        void startPresentation(false);
        return;
      }
      if (event.ctrlKey || event.metaKey) {
        if (isEditingText) return;
        if (key === 'z' && !event.shiftKey) {
          event.preventDefault();
          undo();
        } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
          event.preventDefault();
          redo();
        } else if (key === 'c' && selectedElement && !window.getSelection()?.toString()) {
          event.preventDefault();
          void copySelection();
        } else if (key === 'x' && selectedElement && !window.getSelection()?.toString()) {
          event.preventDefault();
          void copySelection(true);
        } else if (key === 'v' && clipboardState) {
          event.preventDefault();
          void pasteSelection();
        }
        return;
      }
      if ((key === 'delete' || key === 'backspace') && !isEditingText && selectedElement) {
        event.preventDefault();
        removeSelection();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const openTemplate = (tpl: typeof darkTemplates[0]) => {
    setSelectedTemplate({ name: tpl.title, category: 'Slides', description: tpl.subtitle, gradient: tpl.gradient, slides: Math.floor(Math.random() * 8) + 8 });
  };

  const activeComments = comments.filter(comment => comment.slideId === activeSlide?.id);
  const toggleWorkspacePanel = (panel: NonNullable<typeof workspacePanel>) => {
    setWorkspacePanel(current => current === panel ? null : panel);
    setDesignPanelOpen(false);
    setTransitionsPanelOpen(false);
  };

  return (
    <div className="editor-light h-full min-w-0 overflow-hidden bg-white text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <ResizablePanelGroup direction="horizontal" className="relative h-full min-h-0 min-w-0 overflow-hidden">
        <ResizablePanel
          defaultSize={34}
          minSize={20}
          maxSize={55}
          className={`min-w-0 ${isCompactEditor ? mobileToolsOpen ? 'absolute inset-y-0 left-0 z-40 w-[min(85vw,360px)] max-w-full border-r border-gray-200 shadow-2xl' : 'hidden' : ''}`}
        >
          {/* ── Tool Panel ──────────────────────────────── */}
          <div className="relative flex h-full w-full min-w-0 flex-col bg-[#0f1512]">
            {isCompactEditor && mobileToolsOpen && (
              <button
                type="button"
                aria-label="Close template panel"
                onClick={() => setMobileToolsOpen(false)}
                className="absolute right-2 top-2 z-50 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <X size={14} />
              </button>
            )}

        {/* Sub Tabs */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/8 px-3 pb-2 pt-2.5 scrollbar-hide">
          {subTabs.map(t => (
            <button key={t} onClick={() => setActiveSubTab(t)}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                activeSubTab === t ? 'bg-white/12 text-white border border-white/15' : 'text-white/40 hover:text-white/70 hover:bg-white/6'
              }`}>
              {t === 'Creations' && <Sparkles size={10} />}
              {t === 'My templates' && <Presentation size={10} />}
              {t === 'Academy' && <Layers size={10} />}
              {t}
            </button>
          ))}
        </div>

        {activeSubTab === 'My templates' ? (
          <div
            ref={gridRef}
            className="flex-1 overflow-y-auto lib-scroll p-3 grid gap-3 content-start"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))' }}
          >
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : darkTemplates.map(tpl => (
                  <div key={tpl.id} className="tpl-card rounded-xl overflow-hidden cursor-pointer group relative"
                    onClick={() => openTemplate(tpl)}>
                    <img src={tpl.img} alt={tpl.title}
                      className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onLoad={event => { event.currentTarget.dataset.loaded = 'true'; }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-white/25 rounded-xl transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white font-semibold text-sm leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>{tpl.title}</p>
                      <p className="text-white/50 text-xs mt-0.5 line-clamp-1">{tpl.subtitle}</p>
                    </div>
                  </div>
                ))}
          </div>
        ) : activeSubTab === 'Creations' ? (
          <div className="flex-1 overflow-y-auto lib-scroll p-4">
            <section aria-label="Your creations">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Your creations</h2>
                <p className="mt-1 text-xs leading-5 text-white/45">Save versions in this browser and reopen them here.</p>
              </div>
              <button
                type="button"
                onClick={savePresentation}
                className="mb-5 w-full rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#991B1B]"
              >
                Save current presentation
              </button>
              {versions.length ? (
                <ul className="space-y-2">
                  {versions.map(version => (
                    <li key={version.id}>
                      <button
                        type="button"
                        onClick={() => {
                          applyDocument(version.document);
                          setEditorNotice(`Opened saved version: ${version.document.title}`);
                          if (isCompactEditor) setMobileToolsOpen(false);
                        }}
                        className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-3 text-left transition-colors hover:bg-white/[0.08]"
                      >
                        <span className="block truncate text-xs font-medium text-white/85">{version.document.title}</span>
                        <span className="mt-1 block text-[10px] text-white/45">
                          {version.document.slides.length} slides · {new Date(version.createdAt).toLocaleString()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed border-white/15 px-3 py-6 text-center text-xs text-white/45">
                  No saved versions yet. Save your current presentation to add it here.
                </p>
              )}
              <button
                type="button"
                onClick={() => navigate('/ai-builder')}
                className="mt-4 w-full rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/10"
              >
                Create a presentation with AI
              </button>
            </section>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto lib-scroll p-4">
            <section aria-label="Academy resources">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Academy</h2>
                <p className="mt-1 text-xs leading-5 text-white/45">Explore presentations shared by departments and browse the full library.</p>
              </div>
              <ul className="space-y-2">
                {publicPresentations.slice(0, 4).map(presentation => (
                  <li key={presentation.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-xs font-medium leading-5 text-white/85">{presentation.title}</p>
                    <p className="mt-1 text-[10px] text-white/45">{presentation.department} · {presentation.author}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate('/academy')}
                className="mt-4 w-full rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/10"
              >
                Open Academy library
              </button>
            </section>
          </div>
        )}

          </div>
        </ResizablePanel>

        <ResizableHandle
          withHandle
          aria-label="Resize template panel"
          title="Drag to resize the template panel"
          className={`z-10 w-3 shrink-0 cursor-col-resize touch-none border-x border-gray-200 bg-gray-50 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-[#B91C1C] ${isCompactEditor ? 'hidden' : ''}`}
        />

        <ResizablePanel defaultSize={66} minSize={45} className="relative z-10 min-w-0">
          {/* ── Canvas Area ─────────────────────────────── */}
          <div className="relative flex h-full min-w-0 flex-col overflow-hidden">
            {isCompactEditor && mobileToolsOpen && (
              <button
                type="button"
                aria-label="Close template panel"
                onClick={() => setMobileToolsOpen(false)}
                className="absolute inset-0 z-20 cursor-default bg-black/35"
              />
            )}

        {/* Top Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-[#0f1512] px-3 py-2.5 md:flex-nowrap md:px-5">
          <div className="flex min-w-0 items-center gap-2">
            {isCompactEditor && (
              <button
                type="button"
                onClick={() => setMobileToolsOpen(true)}
                aria-label="Open template panel"
                title="Templates and tools"
                className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-white/15 px-2 text-xs text-white/70 transition-colors hover:bg-white/10"
              >
                <PanelLeftOpen size={14} />
                <span>Tools</span>
              </button>
            )}
            <span className="max-w-[32vw] truncate rounded-md bg-yellow-400/20 px-2 py-0.5 text-xs font-medium text-yellow-400">{documentTitle}</span>
            <ChevronRight size={13} className="shrink-0 text-white/25" />
          </div>
          {/* Edit Tools */}
          <div className="flex items-center gap-1 border border-white/10 rounded-xl px-2 py-1">
            <button title="Undo" disabled={!undoStack.length} onClick={undo} className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white/70 disabled:opacity-20">
              <Undo2 size={13} />
            </button>
            <button title="Redo" disabled={!redoStack.length} onClick={redo} className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white/70 disabled:opacity-20">
              <Redo2 size={13} />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white/70">
              <ZoomOut size={13} />
            </button>
            <span className="text-xs text-white/40 w-9 text-center">{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="w-7 h-7 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white/70">
              <ZoomIn size={13} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => void sharePresentation()} className="flex items-center gap-1.5 text-sm text-white/60 border border-white/15 rounded-xl px-3 py-1.5 hover:bg-white/8 transition-colors">
              <Lock size={12} /> Share
            </button>
            <button onClick={() => toggleWorkspacePanel('file')} title="File management" className="w-8 h-8 flex items-center justify-center border border-white/15 rounded-xl hover:bg-white/8 transition-colors">
              <Share2 size={14} className="text-white/50" />
            </button>
            <button className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">A</button>
          </div>
        </div>

        {/* Element Toolbar */}
        <ScrollableToolbar
          label="editor tools"
          wrapperClassName="shrink-0 border-b border-white/8 bg-[#0f1512]"
          scrollClassName="flex items-center gap-1.5 px-3 py-2"
        >
          {[{ icon: Type, label: 'Text', action: addTextBox }, { icon: Image, label: 'Image', action: () => setEditorNotice('Image insertion is not available in this editor yet.') }, { icon: Palette, label: 'Design', action: () => { setTransitionsPanelOpen(false); setDesignPanelOpen(open => !open); } }, { icon: Play, label: 'Transitions', action: () => { setDesignPanelOpen(false); setTransitionsPanelOpen(open => !open); } }, { icon: Presentation, label: 'File', action: () => toggleWorkspacePanel('file') }, { icon: Layers, label: 'View', action: () => toggleWorkspacePanel('view') }, { icon: AlignLeft, label: 'Review', action: () => toggleWorkspacePanel('review') }, { icon: Palette, label: 'Master', action: () => toggleWorkspacePanel('master') }, { icon: Play, label: 'Slide Show', action: () => toggleWorkspacePanel('show') }, { icon: AlignLeft, label: 'Layout', action: () => setEditorNotice('Select a text element and use paragraph alignment controls.') }, { icon: Layers, label: 'Layers', action: () => setEditorNotice(`Current slide has ${activeSlide.elements.length} objects.`) }].map(({ icon: Icon, label, action }) => (
            <button key={label} onClick={action}
              aria-expanded={label === 'Design' ? designPanelOpen : label === 'Transitions' ? transitionsPanelOpen : ['File', 'View', 'Review', 'Master', 'Slide Show'].includes(label) ? workspacePanel === label.toLowerCase().replace('slide show', 'show') : undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${((label === 'Design' && designPanelOpen) || (label === 'Transitions' && transitionsPanelOpen) || workspacePanel === label.toLowerCase().replace('slide show', 'show')) ? 'bg-[#B91C1C]/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/8'}`}
            >
              <Icon size={12} /> {label}
            </button>
          ))}
          <button onClick={addSlide} className="ml-auto flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white hover:bg-white/8 px-3 py-1.5 rounded-lg transition-all">
            <Plus size={12} /> Add slide
          </button>
        </ScrollableToolbar>

        {designPanelOpen && (
          <section aria-label="Slide design controls" className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-white/8 bg-[#131a17] shrink-0">
            <div className="min-w-52">
              <p className="text-xs font-semibold text-white">Design</p>
              <p className="text-[10px] text-white/45">Consistent colors and type make slides clearer and more cohesive.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {designPresets.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  aria-label={`Apply ${preset.name} design to current slide`}
                  aria-pressed={selectedDesignId === preset.id}
                  onClick={() => applyDesign(preset)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                    selectedDesignId === preset.id ? 'border-[#B91C1C]/60 bg-[#B91C1C]/10 text-white' : 'border-white/10 text-white/65 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span className="flex overflow-hidden rounded-full">
                    {preset.swatches.map(color => <span key={color} className="h-3 w-3" style={{ backgroundColor: color }} />)}
                  </span>
                  {preset.name}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-[10px] text-white/55" title="Change the current slide background">
              Slide background
              <input
                aria-label="Slide background color"
                type="color"
                value={activeSlide.bg.startsWith('#') ? activeSlide.bg : '#0d1310'}
                onChange={event => updateSlideBackground(event.target.value)}
                className="h-6 w-7 rounded bg-transparent border-0"
              />
            </label>
            <button
              type="button"
              onClick={() => applyDesign(designPresets.find(preset => preset.id === selectedDesignId) ?? designPresets[0], true)}
              className="editor-tool border border-white/10"
            >
              Apply to all slides
            </button>
          </section>
        )}

        {transitionsPanelOpen && (
          <section aria-label="Slide transition controls" className="flex flex-wrap items-end gap-3 px-4 py-3 border-b border-white/8 bg-[#131a17] shrink-0">
            <div className="min-w-52">
              <p className="text-xs font-semibold text-white">Transitions</p>
              <p className="text-[10px] text-white/45">Choose how this slide exits and when playback advances. Click a blank canvas area to advance manually.</p>
            </div>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">
              Effect
              <select aria-label="Transition effect" value={activeTransition.type} onChange={event => updateTransition({ type: event.target.value as SlideTransitionType })} className="editor-select">
                <option value="none">None</option><option value="fade">Fade</option><option value="push">Push</option><option value="wipe">Wipe</option>
                <option value="split">Split</option><option value="reveal">Reveal</option><option value="morph">Morph</option><option value="zoom">Zoom</option>
                <option value="cover">Cover</option><option value="uncover">Uncover</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">
              Direction
              <select aria-label="Transition direction" value={activeTransition.direction} onChange={event => updateTransition({ direction: event.target.value as TransitionDirection })} className="editor-select">
                <option value="left">Left</option><option value="right">Right</option><option value="up">Up</option><option value="down">Down</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">
              Duration (seconds)
              <input aria-label="Transition duration" type="number" min="0.1" max="3" step="0.1" value={activeTransition.duration}
                onChange={event => updateTransition({ duration: Math.min(3, Math.max(0.1, Number(event.target.value))) })}
                className="editor-select w-20" />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">
              Sound
              <select aria-label="Transition sound" value={activeTransition.sound} onChange={event => updateTransition({ sound: event.target.value as TransitionSound })} className="editor-select">
                <option value="none">None</option><option value="chime">Chime</option><option value="whoosh">Whoosh</option>
              </select>
            </label>
            <label title="Click a blank area of the slide canvas to advance; slide objects remain selectable." className="flex items-center gap-1.5 text-[10px] text-white/55 whitespace-nowrap">
              <input aria-label="Advance on click" type="checkbox" checked={activeTransition.advanceOnClick}
                onChange={event => updateTransition({ advanceOnClick: event.target.checked })} />
              Advance on click
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">
              Advance after
              <select aria-label="Advance after time" value={activeTransition.advanceAfter} onChange={event => updateTransition({ advanceAfter: Number(event.target.value) })} className="editor-select">
                <option value="0">Off</option><option value="3">3 seconds</option><option value="5">5 seconds</option>
                <option value="10">10 seconds</option><option value="15">15 seconds</option>
              </select>
            </label>
            <button type="button" onClick={previewTransition} className="editor-tool border border-white/10">
              <Play size={12} /> Preview
            </button>
            <button type="button" onClick={applyTransitionToAll} className="editor-tool border border-white/10">
              Apply to all slides
            </button>
          </section>
        )}

        {workspacePanel === 'show' && (
          <section aria-label="Slide show controls" className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-white/8 bg-[#131a17] shrink-0">
            <div className="mr-3 min-w-48">
              <p className="text-xs font-semibold text-white">Slide Show</p>
              <p className="text-[10px] text-white/45">Present locally; Arrow keys navigate, B/W blank the screen, and Escape exits.</p>
            </div>
            <button type="button" onClick={() => void startPresentation(false)} className="editor-tool border border-white/10">Start from beginning</button>
            <button type="button" onClick={() => void startPresentation(true)} className="editor-tool border border-white/10">Start from current</button>
            <button type="button" onClick={() => void startPresentation(true, true)} className="editor-tool border border-white/10">Presenter View</button>
            <button type="button" onClick={() => setPresentationPaused(paused => !paused)} className="editor-tool border border-white/10">{presentationPaused ? 'Resume' : 'Pause'}</button>
            <button type="button" onClick={() => setPresentationScreen(screen => screen === 'black' ? 'normal' : 'black')} className="editor-tool border border-white/10">Black screen</button>
            <button type="button" onClick={() => setPresentationScreen(screen => screen === 'white' ? 'normal' : 'white')} className="editor-tool border border-white/10">White screen</button>
            <button type="button" onClick={() => setPresentationTool(tool => tool === 'laser' ? null : 'laser')} className={`editor-tool border border-white/10 ${presentationTool === 'laser' ? 'bg-red-500/20 text-red-200' : ''}`}>Laser pointer</button>
            <button type="button" onClick={() => setPresentationTool(tool => tool === 'pen' ? null : 'pen')} className={`editor-tool border border-white/10 ${presentationTool === 'pen' ? 'bg-white/15 text-white' : ''}`}>Pen</button>
            <button type="button" onClick={() => setPresentationTool(tool => tool === 'highlighter' ? null : 'highlighter')} className={`editor-tool border border-white/10 ${presentationTool === 'highlighter' ? 'bg-yellow-300/20 text-yellow-100' : ''}`}>Highlighter</button>
            <button type="button" disabled={isRecording && recordingMode !== 'presentation'} onClick={() => void toggleRecording('presentation')} className={`editor-tool border border-white/10 ${isRecording && recordingMode === 'presentation' ? 'text-red-300' : ''}`}>{isRecording && recordingMode === 'presentation' ? 'Stop recording' : 'Record presentation'}</button>
            <button type="button" disabled={isRecording && recordingMode !== 'narration'} onClick={() => void toggleRecording('narration')} className={`editor-tool border border-white/10 ${isRecording && recordingMode === 'narration' ? 'text-red-300' : ''}`}>{isRecording && recordingMode === 'narration' ? 'Stop narration' : 'Record narration'}</button>
            <button type="button" onClick={() => void startPresentation(false, false, true)} className="editor-tool border border-white/10">Rehearse timings</button>
            {showPresenter && <button type="button" onClick={endPresentation} className="editor-tool border border-white/10">End show</button>}
          </section>
        )}

        {workspacePanel === 'review' && (
          <section aria-label="Review and collaboration" className="flex flex-col gap-3 px-4 py-3 border-b border-white/8 bg-[#131a17] max-h-72 overflow-y-auto shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-auto">
                <p className="text-xs font-semibold text-white">Review & Collaboration</p>
                <p className="text-[10px] text-white/45">Comments and review notes are stored in this browser.</p>
              </div>
              <label className="flex items-center gap-2 text-[10px] text-white/55">Proofing language
                <select aria-label="Proofing language" value={proofingLanguage} onChange={event => setProofingLanguage(event.target.value)} className="editor-select">
                  <option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="fr-FR">French</option><option value="es-ES">Spanish</option>
                </select>
              </label>
              <button type="button" onClick={checkAccessibility} className="editor-tool border border-white/10">Accessibility check</button>
              <span className="text-[10px] text-white/40">Browser spell-check uses the selected system language; grammar checking needs a configured service.</span>
            </div>
            <div className="flex items-center gap-2">
              <textarea aria-label="New comment" value={commentDraft} onChange={event => setCommentDraft(event.target.value)} placeholder="Add a comment or mention someone with @name" rows={2} className="editor-select min-w-0 flex-1 resize-y" />
              <button type="button" onClick={addComment} disabled={!commentDraft.trim()} className="editor-tool border border-white/10">Add comment</button>
            </div>
            <div className="space-y-2">
              {activeComments.length === 0 && <p className="text-[11px] text-white/40">No comments on this slide.</p>}
              {activeComments.map(comment => (
                <article key={comment.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-white/45">{comment.author} · {new Date(comment.createdAt).toLocaleString()}{comment.elementId ? ' · linked to selected object' : ''}</p>
                      <p className="mt-1 whitespace-pre-wrap text-xs text-white/80">{comment.text}</p>
                    </div>
                    <button type="button" onClick={() => setComments(current => current.map(item => item.id === comment.id ? { ...item, resolved: !item.resolved } : item))} className="editor-tool">{comment.resolved ? 'Reopen' : 'Resolve'}</button>
                    <button type="button" onClick={() => setComments(current => current.filter(item => item.id !== comment.id))} className="editor-tool">Delete</button>
                  </div>
                  {comment.replies.map(reply => <p key={reply.id} className="ml-3 mt-2 border-l border-white/15 pl-2 text-[11px] text-white/60"><strong>{reply.author}:</strong> {reply.text}</p>)}
                  <div className="mt-2 flex gap-2">
                    <input aria-label={`Reply to comment by ${comment.author}`} value={replyDrafts[comment.id] ?? ''} onChange={event => setReplyDrafts(current => ({ ...current, [comment.id]: event.target.value }))} placeholder="Reply" className="editor-select min-w-0 flex-1" />
                    <button type="button" onClick={() => replyToComment(comment.id)} className="editor-tool">Reply</button>
                  </div>
                </article>
              ))}
            </div>
            {proofingResults && <div role="status" className="space-y-1 text-[11px] text-white/65">{proofingResults.map((result, index) => <p key={index}>{result}</p>)}</div>}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-2">
              <button type="button" onClick={() => void sharePresentation()} className="editor-tool border border-white/10">Share link</button>
              <button type="button" disabled title="Realtime co-editing requires a configured collaboration backend." className="editor-tool opacity-50">Invite collaborators</button>
              <span className="text-[10px] text-white/40">Live editing, mentions, and shared version history require a collaboration service.</span>
            </div>
          </section>
        )}

        {workspacePanel === 'view' && (
          <section aria-label="Workspace views" className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-white/8 bg-[#131a17] shrink-0">
            <div className="mr-3">
              <p className="text-xs font-semibold text-white">Workspace View</p>
              <p className="text-[10px] text-white/45">Switch between editing, sorting, outline, notes, and reading.</p>
            </div>
            {(['normal', 'sorter', 'reading', 'outline', 'notes'] as EditorViewMode[]).map(mode => (
              <button key={mode} type="button" onClick={() => {
                setViewMode(mode);
              }} aria-pressed={viewMode === mode} className={`editor-tool border border-white/10 capitalize ${viewMode === mode ? 'bg-[#B91C1C]/20 text-white' : ''}`}>
                {mode === 'sorter' ? 'Slide Sorter' : mode === 'normal' ? 'Normal view' : mode === 'notes' ? 'Notes Page' : `${mode} view`}
              </button>
            ))}
            <label className="editor-tool"><input type="checkbox" checked={showRulers} onChange={event => setShowRulers(event.target.checked)} /> Ruler</label>
            <label className="editor-tool"><input type="checkbox" checked={showGuides} onChange={event => setShowGuides(event.target.checked)} /> Guides</label>
            <label className="editor-tool"><input type="checkbox" checked={showGridlines} onChange={event => setShowGridlines(event.target.checked)} /> Gridlines</label>
            <button type="button" onClick={() => window.open(window.location.href, '_blank', 'noopener,noreferrer')} className="editor-tool border border-white/10">New window</button>
            <button type="button" disabled title="Window arrangement depends on your operating system." className="editor-tool opacity-50">Arrange windows</button>
            <button type="button" onClick={() => setZoom(100)} className="editor-tool border border-white/10">Fit to window</button>
          </section>
        )}

        {workspacePanel === 'master' && (
          <section aria-label="Slide master settings" className="flex flex-wrap items-end gap-3 px-4 py-3 border-b border-white/8 bg-[#131a17] shrink-0">
            <div className="min-w-44">
              <p className="text-xs font-semibold text-white">Slide Master</p>
              <p className="text-[10px] text-white/45">Set reusable background, typography, footer, date, and page number placeholders.</p>
            </div>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">Global background
              <input aria-label="Master background color" type="color" value={master.background || '#ffffff'} onChange={event => setMaster(current => ({ ...current, background: event.target.value }))} className="h-7 w-12 rounded bg-transparent border-0" />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">Global font
              <select aria-label="Master font family" value={master.fontFamily} onChange={event => setMaster(current => ({ ...current, fontFamily: event.target.value }))} className="editor-select">
                {['Manrope', 'Arial', 'Georgia', 'Times New Roman', 'Verdana', 'DM Sans', 'Playfair Display'].map(font => <option key={font}>{font}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">Footer
              <input aria-label="Master footer text" value={master.footer} onChange={event => setMaster(current => ({ ...current, footer: event.target.value }))} placeholder="Organization or presentation footer" className="editor-select w-56" />
            </label>
            <label className="editor-tool"><input type="checkbox" checked={master.showDate} onChange={event => setMaster(current => ({ ...current, showDate: event.target.checked }))} /> Date</label>
            <label className="editor-tool"><input type="checkbox" checked={master.showPageNumbers} onChange={event => setMaster(current => ({ ...current, showPageNumbers: event.target.checked }))} /> Page numbers</label>
            <button type="button" onClick={applyMasterToSlides} className="editor-tool border border-white/10">Apply master to all slides</button>
            <label className="flex flex-col gap-1 text-[10px] text-white/55">Reusable layout
              <select aria-label="Reusable slide layout" value={selectedLayout} onChange={event => setSelectedLayout(event.target.value)} className="editor-select">
                <option value="title">Title slide</option><option value="title-content">Title and content</option>
                <option value="two-columns">Two columns</option><option value="section-divider">Section divider</option>
                <option value="image-caption">Image with caption</option><option value="quote">Quote</option>
                <option value="data">Data slide</option><option value="closing">Closing slide</option>
              </select>
            </label>
            <button type="button" onClick={addSlideWithLayout} className="editor-tool border border-white/10">Add slide with layout</button>
          </section>
        )}

        {workspacePanel === 'file' && (
          <section aria-label="Presentation file management" className="flex flex-wrap items-end gap-2 px-4 py-3 border-b border-white/8 bg-[#131a17] max-h-72 overflow-y-auto shrink-0">
            <div className="mr-3 min-w-44">
              <p className="text-xs font-semibold text-white">Presentation File</p>
              <p className="text-[10px] text-white/45">Browser-local autosave; use NRS JSON or PowerPoint to move files.</p>
            </div>
            <button type="button" onClick={createNewPresentation} className="editor-tool border border-white/10">New</button>
            <button type="button" onClick={() => importFileRef.current?.click()} className="editor-tool border border-white/10">Open</button>
            <input ref={importFileRef} type="file" accept=".json,.nrs.json,application/json" onChange={event => void importPresentation(event)} className="hidden" />
            <button type="button" onClick={savePresentation} className="editor-tool border border-white/10">Save</button>
            <button type="button" onClick={saveAs} className="editor-tool border border-white/10">Save As</button>
            <label className="editor-tool"><input type="checkbox" checked={autoSave} onChange={event => setAutoSave(event.target.checked)} /> AutoSave</label>
            <button type="button" onClick={() => void exportPowerPoint()} className="editor-tool border border-white/10">Export .pptx</button>
            <button type="button" onClick={printPresentation} className="editor-tool border border-white/10">Print</button>
            <button type="button" onClick={() => void sharePresentation()} className="editor-tool border border-white/10">Share</button>
            <button type="button" onClick={() => setDocumentTitle(window.prompt('Rename presentation', documentTitle)?.trim() || documentTitle)} className="editor-tool border border-white/10">Rename</button>
            <button type="button" onClick={saveVersion} className="editor-tool border border-white/10">Create version</button>
            <span className="w-full text-[10px] text-white/45">Properties: {slides.length} slides · {slides.reduce((count, slide) => count + slide.elements.length, 0)} objects · {comments.length} comments · local version history</span>
            {versions.map(version => (
              <div key={version.id} className="flex w-full items-center gap-2 text-[10px] text-white/60">
                <span className="min-w-0 flex-1">{version.label}</span>
                <button type="button" onClick={() => restoreVersion(version)} className="editor-tool">Restore</button>
              </div>
            ))}
          </section>
        )}

        {/* Clipboard and drawing tools */}
        <ScrollableToolbar
          label="object tools"
          wrapperClassName="shrink-0 border-b border-white/8 bg-[#111815]"
          scrollClassName="flex items-center gap-1 px-2 py-2"
        >
          <button title="Cut selected object" disabled={!selectedElement} onClick={() => void copySelection(true)} className="editor-tool" aria-label="Cut selected object"><Scissors size={13} /><span>Cut</span></button>
          <button title="Copy selected object" disabled={!selectedElement} onClick={() => void copySelection()} className="editor-tool" aria-label="Copy selected object"><Copy size={13} /><span>Copy</span></button>
          <button title="Paste clipboard object or text" onClick={() => void pasteSelection()} className="editor-tool" aria-label="Paste"><ClipboardPaste size={13} /><span>Paste</span></button>
          <button title="Copy selected object formatting, then select another object" disabled={!selectedElement} onClick={applyFormatPainter} className={`editor-tool ${painterStyle ? 'bg-[#B91C1C]/20 text-white' : ''}`} aria-label="Format Painter"><Paintbrush size={13} /><span>Format Painter</span></button>
          <span className="mx-1 h-5 w-px bg-white/10" />
          <button onClick={() => addShape('rectangle')} className="editor-tool" title="Insert rectangle"><Square size={13} /><span>Rectangle</span></button>
          <button onClick={() => addShape('rounded')} className="editor-tool" title="Insert rounded rectangle"><span className="inline-block w-3 h-3 rounded border border-current" /><span>Rounded</span></button>
          <button onClick={() => addShape('circle')} className="editor-tool" title="Insert circle"><Circle size={13} /><span>Circle</span></button>
          <button onClick={() => addShape('arrow')} className="editor-tool" title="Insert arrow"><span>→</span><span>Arrow</span></button>
          <button onClick={() => addShape('line')} className="editor-tool" title="Insert line"><Minus size={13} /><span>Line</span></button>
          <button onClick={() => setDrawingMode(value => !value)} className={`editor-tool ${drawingMode ? 'bg-[#B91C1C]/20 text-white' : ''}`} title="Draw freeform stroke on the slide"><span>〰</span><span>{drawingMode ? 'Finish drawing' : 'Scribble'}</span></button>
          <span className="mx-1 h-5 w-px bg-white/10" />
          <label className="flex items-center gap-1 text-[10px] text-white/45 whitespace-nowrap" title="Shape fill">
            Fill<input type="color" disabled={!selectedElement || selectedElement.type === 'text'} value={shapeFill} onChange={event => {
              setShapeFill(event.target.value);
              changeSelected({ background: event.target.value });
            }} className="h-5 w-6 rounded bg-transparent border-0" />
          </label>
          <label className="flex items-center gap-1 text-[10px] text-white/45 whitespace-nowrap" title="Shape outline">
            Outline<input type="color" disabled={!selectedElement || selectedElement.type === 'text'} value={shapeOutline} onChange={event => {
              setShapeOutline(event.target.value);
              changeSelected({ outline: event.target.value });
            }} className="h-5 w-6 rounded bg-transparent border-0" />
          </label>
          <button onClick={() => changeSelected({ shadow: !selectedElement?.shadow })} disabled={!selectedElement} className="editor-tool" title="Toggle object shadow">Shadow</button>
          <button onClick={groupSelection} disabled={selectedElementIds.length < 2} className="editor-tool" title="Group selected objects">Group</button>
          <button onClick={ungroupSelection} disabled={!selectedElementIds.some(id => activeSlide.elements.find(element => element.id === id)?.groupId)} className="editor-tool" title="Ungroup selected objects">Ungroup</button>
          <button onClick={() => updateElements(selectedElementIds.map(id => ({ id, patch: { locked: !selectedElement?.locked } })))} disabled={!selectedElement} className="editor-tool" title="Lock or unlock selected objects">{selectedElement?.locked ? 'Unlock' : 'Lock'}</button>
          <button onClick={() => updateElements(selectedElementIds.map(id => ({ id, patch: { hidden: !selectedElement?.hidden } })))} disabled={!selectedElement} className="editor-tool" title="Hide or show selected objects">{selectedElement?.hidden ? 'Show' : 'Hide'}</button>
          <button onClick={() => reorderSelection('front')} disabled={!selectedElementIds.length} className="editor-tool" title="Bring to front">Front</button>
          <button onClick={() => reorderSelection('back')} disabled={!selectedElementIds.length} className="editor-tool" title="Send to back">Back</button>
          <button onClick={() => alignSelection('left')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected left">Align L</button>
          <button onClick={() => alignSelection('center')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected center">Align C</button>
          <button onClick={() => alignSelection('right')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected right">Align R</button>
          <button onClick={() => alignSelection('top')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected top">Align T</button>
          <button onClick={() => alignSelection('middle')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected middle">Align M</button>
          <button onClick={() => alignSelection('bottom')} disabled={selectedElementIds.length < 2} className="editor-tool" title="Align selected bottom">Align B</button>
          <button onClick={() => distributeSelection('horizontal')} disabled={selectedElementIds.length < 3} className="editor-tool" title="Distribute selected objects horizontally">Distribute H</button>
          <button onClick={() => distributeSelection('vertical')} disabled={selectedElementIds.length < 3} className="editor-tool" title="Distribute selected objects vertically">Distribute V</button>
          {([
            ['x', 'X'], ['y', 'Y'], ['width', 'W'], ['height', 'H'],
          ] as const).map(([dimension, label]) => (
            <label key={dimension} className="flex items-center gap-1 text-[10px] text-white/45 whitespace-nowrap" title={`${label} position or size (%)`}>
              {label}
              <input
                type="number"
                min={dimension === 'width' || dimension === 'height' ? 1 : 0}
                max={dimension === 'x' ? 100 - (selectedElement?.width ?? 0)
                  : dimension === 'y' ? 100 - (selectedElement?.height ?? 0)
                    : dimension === 'width' ? 100 - (selectedElement?.x ?? 0)
                      : 100 - (selectedElement?.y ?? 0)}
                value={selectedElement?.[dimension] ?? 0}
                disabled={!selectedElement}
                onChange={event => changeSelectedDimension(dimension, Number(event.target.value))}
                className="editor-select w-12"
              />
            </label>
          ))}
          <button onClick={removeSelection} disabled={!selectedElement} className="editor-tool" title="Delete selected object"><Trash2 size={13} /><span>Delete</span></button>
        </ScrollableToolbar>

        {/* Font and paragraph tools */}
        <ScrollableToolbar
          label="text tools"
          wrapperClassName="shrink-0 border-b border-white/8 bg-[#0f1512]"
          scrollClassName="flex items-center gap-1 px-2 py-2"
        >
          <select aria-label="Font family" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.fontFamily ?? 'Manrope'} onChange={event => changeSelected({ fontFamily: event.target.value })} className="editor-select min-w-28">
            {['Manrope', 'Arial', 'Georgia', 'Times New Roman', 'Verdana', 'DM Sans', 'Playfair Display'].map(font => <option key={font} value={font}>{font}</option>)}
          </select>
          <input aria-label="Font size" type="number" min="6" max="96" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.fontSize ?? 20} onChange={event => changeSelected({ fontSize: Math.min(96, Math.max(6, Number(event.target.value))) })} className="editor-select w-14" />
          <button title="Increase font size" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ fontSize: Math.min(96, (selectedElement?.fontSize ?? 20) + 2) })} className="editor-tool">A+</button>
          <button title="Decrease font size" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ fontSize: Math.max(6, (selectedElement?.fontSize ?? 20) - 2) })} className="editor-tool">A−</button>
          <button title="Bold" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ bold: !selectedElement?.bold })} className={`editor-tool ${selectedElement?.bold ? 'bg-white/15 text-white' : ''}`}><Bold size={13} /></button>
          <button title="Italic" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ italic: !selectedElement?.italic })} className={`editor-tool ${selectedElement?.italic ? 'bg-white/15 text-white' : ''}`}><Italic size={13} /></button>
          <button title="Underline" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ underline: !selectedElement?.underline })} className={`editor-tool ${selectedElement?.underline ? 'bg-white/15 text-white' : ''}`}><Underline size={13} /></button>
          <button title="Strikethrough" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ strike: !selectedElement?.strike })} className={`editor-tool ${selectedElement?.strike ? 'bg-white/15 text-white' : ''}`}><Strikethrough size={13} /></button>
          <label className="editor-tool" title="Text color">Color<input aria-label="Text color" type="color" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.color?.startsWith('#') ? selectedElement.color : '#ffffff'} onChange={event => changeSelected({ color: event.target.value })} className="h-4 w-5 bg-transparent border-0" /></label>
          <button title="Highlight text" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ highlight: selectedElement?.highlight === '#fef08a' ? 'transparent' : '#fef08a' })} className={`editor-tool ${selectedElement?.highlight === '#fef08a' ? 'bg-white/15 text-white' : ''}`}><Highlighter size={13} /></button>
          <button title="Clear formatting" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={clearFormatting} className="editor-tool">Clear</button>
          <select aria-label="Text case" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.textCase ?? 'none'} onChange={event => changeSelected({ textCase: event.target.value as TextCase })} className="editor-select">
            <option value="none">Aa</option><option value="uppercase">UPPER</option><option value="lowercase">lower</option><option value="capitalize">Title</option>
          </select>
          <select aria-label="Character spacing" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.letterSpacing ?? 0} onChange={event => changeSelected({ letterSpacing: Number(event.target.value) })} className="editor-select">
            <option value="0">Spacing</option><option value="1">1 px</option><option value="2">2 px</option><option value="4">4 px</option>
          </select>
          <span className="mx-1 h-5 w-px bg-white/10" />
          <button title="Bullets" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ listStyle: selectedElement?.listStyle === 'bullet' ? 'none' : 'bullet' })} className={`editor-tool ${selectedElement?.listStyle === 'bullet' ? 'bg-white/15 text-white' : ''}`}><List size={13} /></button>
          <button title="Numbering" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ listStyle: selectedElement?.listStyle === 'number' ? 'none' : 'number' })} className={`editor-tool ${selectedElement?.listStyle === 'number' ? 'bg-white/15 text-white' : ''}`}><ListOrdered size={13} /></button>
          <button title="Align left" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ align: 'left' })} className="editor-tool"><AlignLeft size={13} /></button>
          <button title="Align center" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ align: 'center' })} className="editor-tool"><AlignCenter size={13} /></button>
          <button title="Align right" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ align: 'right' })} className="editor-tool"><AlignRight size={13} /></button>
          <button title="Justify" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ align: 'justify' })} className="editor-tool"><AlignJustify size={13} /></button>
          <select aria-label="Line spacing" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.lineHeight ?? 1.3} onChange={event => changeSelected({ lineHeight: Number(event.target.value) })} className="editor-select">
            <option value="0.9">Line 0.9</option><option value="1.1">Line 1.1</option><option value="1.3">Line 1.3</option><option value="1.5">Line 1.5</option><option value="2">Line 2</option>
          </select>
          <button title="Indent paragraph" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ indent: Math.min(5, (selectedElement?.indent ?? 0) + 1) })} className="editor-tool">Indent</button>
          <button title="Outdent paragraph" disabled={!selectedElement || selectedElement.type !== 'text'} onClick={() => changeSelected({ indent: Math.max(0, (selectedElement?.indent ?? 0) - 1) })} className="editor-tool">Outdent</button>
          <select aria-label="Text direction" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.direction ?? 'ltr'} onChange={event => changeSelected({ direction: event.target.value as 'ltr' | 'rtl' })} className="editor-select">
            <option value="ltr">LTR</option><option value="rtl">RTL</option>
          </select>
          <select aria-label="Vertical alignment" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.verticalAlign ?? 'middle'} onChange={event => changeSelected({ verticalAlign: event.target.value as SlideElement['verticalAlign'] })} className="editor-select">
            <option value="top">Top</option><option value="middle">Middle</option><option value="bottom">Bottom</option>
          </select>
          <select aria-label="Text columns" disabled={!selectedElement || selectedElement.type !== 'text'} value={selectedElement?.columns ?? 1} onChange={event => changeSelected({ columns: Number(event.target.value) })} className="editor-select">
            <option value="1">1 col</option><option value="2">2 cols</option><option value="3">3 cols</option>
          </select>
        </ScrollableToolbar>

        {/* Canvas */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          {(editorNotice || drawingMode) && (
            <div role="status" className={`absolute top-3 right-4 z-20 flex items-center gap-3 rounded-lg border border-white/10 bg-[#1e2522]/95 px-3 py-2 text-xs text-white/75 shadow-lg ${drawingMode ? 'pointer-events-none' : ''}`}>
              <span>{drawingMode ? 'Scribble mode: drag on the slide to draw.' : editorNotice}</span>
              {!drawingMode && (
                <button onClick={() => setEditorNotice('')} title="Dismiss message" className="text-white/50 hover:text-white">
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {viewMode === 'sorter' ? (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {slides.map((slide, index) => (
                  <article key={slide.id} className={`rounded-xl border p-2 ${index === selectedSlide ? 'border-[#B91C1C]' : 'border-white/10'}`}>
                    <button type="button" onClick={() => changeSlide(index)} className="aspect-video w-full rounded-lg p-2 text-left text-xs text-white" style={{ background: slide.bg }}>
                      <span className="line-clamp-2">{index + 1}. {slide.label}</span>
                    </button>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] text-white/45">{slide.elements.length} objects</span>
                      <div className="flex gap-1">
                        <button type="button" onClick={() => moveSlide(index, index - 1)} className="editor-tool" title="Move slide earlier">↑</button>
                        <button type="button" onClick={() => moveSlide(index, index + 1)} className="editor-tool" title="Move slide later">↓</button>
                        <button type="button" onClick={() => { changeSlide(index); setViewMode('normal'); }} className="editor-tool">Edit</button>
                      </div>
                    </div>
                  </article>
                ))}
                <button type="button" onClick={addSlide} className="aspect-video rounded-xl border-2 border-dashed border-white/15 text-white/50 hover:border-white/30">+ Add slide</button>
              </div>
            </div>
          ) : viewMode === 'outline' ? (
            <div className="flex-1 overflow-y-auto p-6">
              <ol className="mx-auto max-w-3xl space-y-3">
                {slides.map((slide, index) => (
                  <li key={slide.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                    <button type="button" onClick={() => { changeSlide(index); setViewMode('normal'); }} className="w-full text-left">
                      <span className="text-xs text-[#B91C1C]">{index + 1}. {slide.label}</span>
                      <div className="mt-1 space-y-1">
                        {slide.elements.filter(element => element.type === 'text').map((element, textIndex) => (
                          <p key={element.id} className={textIndex === 0 ? 'text-sm font-semibold text-white' : 'ml-4 text-xs text-white/60'}>
                            {element.content || '(empty text)'}
                          </p>
                        ))}
                      </div>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <>
              <div className="flex-1 flex items-center justify-center gap-3 p-6 pb-2">
                {viewMode === 'reading' && <button type="button" onClick={() => changeSlide(selectedSlide - 1)} disabled={selectedSlide === 0} className="editor-tool">Previous</button>}
                <div
                  ref={slideRef}
                  className={`aspect-video rounded-xl overflow-hidden shadow-2xl ${viewMode === 'reading' ? '' : 'border-2 border-[#B91C1C]/40 ring-4 ring-[#B91C1C]/10'} transition-all`}
                  style={{ maxWidth: `${Math.min(760, 760 * zoom / 100)}px`, width: '100%' }}
                >
                  <SlideCanvas
                    slide={activeSlide}
                    selectedElementId={viewMode === 'reading' ? null : selectedElementId}
                    selectedElementIds={viewMode === 'reading' ? [] : selectedElementIds}
                    onSelectElement={viewMode === 'reading' ? () => undefined : selectElement}
                    onUpdateElement={viewMode === 'reading' ? () => undefined : updateElement}
                    onUpdateElements={viewMode === 'reading' ? () => undefined : updateElements}
                    drawingMode={viewMode !== 'reading' && drawingMode}
                    drawingOutline={shapeOutline}
                    onCreateScribble={createScribble}
                    showGridlines={showGridlines && viewMode !== 'reading'}
                    showGuides={showGuides && viewMode !== 'reading'}
                    showRulers={showRulers && viewMode !== 'reading'}
                    proofingLanguage={proofingLanguage}
                    readOnly={viewMode === 'reading'}
                    onBackgroundClick={() => {
                      if ((viewMode === 'reading' || activeTransition.advanceOnClick) && !drawingMode) changeSlide(selectedSlide + 1);
                    }}
                  />
                </div>
                {viewMode === 'reading' && <button type="button" onClick={() => changeSlide(selectedSlide + 1)} disabled={selectedSlide === slides.length - 1} className="editor-tool">Next</button>}
              </div>
              {viewMode === 'notes' && (
                <div className="mx-auto mb-2 w-[min(760px,90%)] shrink-0">
                  <label className="flex flex-col gap-1 text-[10px] text-white/55">Speaker notes
                    <textarea aria-label={`Speaker notes for slide ${selectedSlide + 1}`} value={activeSlide.notes ?? ''} onChange={event => updateSlideNotes(event.target.value)} rows={3} className="editor-select resize-y" placeholder="Add private notes for this slide" />
                  </label>
                  {activeSlide.imagePrompt && (
                    <section aria-label={`Image generation prompt for slide ${selectedSlide + 1}`} className="mt-2 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[10px] font-medium text-white/65">Image generation prompt</h3>
                        <span className="text-[10px] text-white/40">Prompt only · no image generated</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-white/80">{activeSlide.imagePrompt}</p>
                      <p className="mt-2 text-[10px] capitalize text-white/45">
                        Placement: {activeSlide.imagePlacement ?? 'not set'} · Style: {activeSlide.imageStyle ?? 'not set'}
                      </p>
                    </section>
                  )}
                </div>
              )}
              {viewMode === 'normal' && (
                <div className="flex gap-2 px-5 pb-3 pt-1 overflow-x-auto scrollbar-hide shrink-0">
                  {slides.map((slide, i) => (
                    <button
                      key={slide.id}
                      onClick={() => changeSlide(i)}
                      title={slide.label}
                      className={`shrink-0 rounded-lg overflow-hidden border-2 transition-all ${i === selectedSlide ? 'border-[#B91C1C] shadow-md scale-105' : 'border-white/10 hover:border-white/30'}`}
                      style={{ width: 88, height: 56 }}
                    >
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-white/50 relative overflow-hidden" style={{ background: slide.bg }}>
                        <span className="relative z-10">{i + 1}</span>
                      </div>
                    </button>
                  ))}
                  <button onClick={addSlide} className="shrink-0 w-[88px] h-14 rounded-lg border-2 border-dashed border-white/15 flex items-center justify-center text-white/30 hover:border-white/30 hover:text-white/50 transition-all"><Plus size={16} /></button>
                </div>
              )}
            </>
          )}

          {/* Prompt Bar */}
          <div className="px-5 pb-4 shrink-0">
            <div className="bg-[#1e2522] rounded-2xl border border-white/8 p-3 shadow-xl">
              <p className="text-xs text-white/50 mb-2 px-1">
                Change the layout of{' '}
                <span className="inline-flex items-center gap-1 bg-white/10 px-1.5 py-0.5 rounded text-xs text-white/80 cursor-pointer">
                  🖼 slide{selectedSlide + 1} ▾
                </span>{' '}
                to
              </p>
              <div className="bg-[#B91C1C]/15 border border-[#B91C1C]/30 rounded-xl px-3 py-2 text-sm text-[#B91C1C] font-medium cursor-text">
                modern dark business layout with bold typography
              </div>
            </div>
          </div>
        </div>

      </div>
      </ResizablePanel>
      </ResizablePanelGroup>

      {showPresenter && (
        <div className="fixed inset-0 z-[100] flex bg-black text-white">
          {presentationScreen !== 'normal' ? (
            <button type="button" aria-label="Return to presentation" onClick={() => setPresentationScreen('normal')} className={`flex-1 ${presentationScreen === 'white' ? 'bg-white' : 'bg-black'}`} />
          ) : (
            <>
              <main className="flex min-w-0 flex-1 flex-col items-center justify-center p-4">
                <div
                  ref={presentationFrameRef}
                  className="relative flex aspect-video w-full max-w-[min(90vw,140vh)] items-center justify-center overflow-hidden bg-black"
                  onPointerDown={event => {
                    if (presentationTool !== 'pen' && presentationTool !== 'highlighter') return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    const point = `${((event.clientX - bounds.left) / bounds.width * 100).toFixed(2)},${((event.clientY - bounds.top) / bounds.height * 100).toFixed(2)}`;
                    presentationPointsRef.current = [point];
                    setLivePresentationMark(point);
                  }}
                  onPointerMove={event => {
                    const bounds = event.currentTarget.getBoundingClientRect();
                    setLaserPosition({
                      x: Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100)),
                      y: Math.max(0, Math.min(100, (event.clientY - bounds.top) / bounds.height * 100)),
                    });
                    if (presentationPointsRef.current.length && (presentationTool === 'pen' || presentationTool === 'highlighter')) {
                      const point = `${((event.clientX - bounds.left) / bounds.width * 100).toFixed(2)},${((event.clientY - bounds.top) / bounds.height * 100).toFixed(2)}`;
                      presentationPointsRef.current.push(point);
                      setLivePresentationMark(presentationPointsRef.current.join(' '));
                    }
                  }}
                  onPointerUp={() => {
                    if (presentationPointsRef.current.length && (presentationTool === 'pen' || presentationTool === 'highlighter')) {
                      setPresentationInk(current => [...current, {
                        points: presentationPointsRef.current.join(' '),
                        tool: presentationTool,
                      }]);
                    }
                    presentationPointsRef.current = [];
                    setLivePresentationMark('');
                  }}
                  onClick={() => {
                    if (!presentationPaused && presentationTool === null) changeSlide(selectedSlide + 1);
                  }}
                >
                  <div className="pointer-events-none absolute inset-0">
                    <SlideCanvas
                      slide={activeSlide}
                      selectedElementId={null}
                      selectedElementIds={[]}
                      onSelectElement={() => undefined}
                      onUpdateElement={() => undefined}
                      onUpdateElements={() => undefined}
                      drawingMode={false}
                      drawingOutline={shapeOutline}
                      onCreateScribble={() => undefined}
                      onBackgroundClick={() => undefined}
                      showGridlines={false}
                      showGuides={false}
                      showRulers={false}
                      proofingLanguage={proofingLanguage}
                      readOnly
                    />
                  </div>
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {presentationInk.map((mark, index) => <polyline key={index} points={mark.points} fill="none" stroke={mark.tool === 'highlighter' ? '#fde047' : '#f8fafc'} strokeOpacity={mark.tool === 'highlighter' ? '.45' : '1'} strokeWidth={mark.tool === 'highlighter' ? '3' : '0.5'} vectorEffect="non-scaling-stroke" />)}
                    {livePresentationMark && <polyline points={livePresentationMark} fill="none" stroke={presentationTool === 'highlighter' ? '#fde047' : '#f8fafc'} strokeOpacity={presentationTool === 'highlighter' ? '.45' : '1'} strokeWidth={presentationTool === 'highlighter' ? '3' : '0.5'} vectorEffect="non-scaling-stroke" />}
                  </svg>
                  {presentationTool === 'laser' && laserPosition && <span aria-hidden="true" className="pointer-events-none absolute h-3 w-3 rounded-full bg-red-500 shadow-[0_0_16px_5px_rgba(239,68,68,.65)]" style={{ left: `${laserPosition.x}%`, top: `${laserPosition.y}%`, transform: 'translate(-50%,-50%)' }} />}
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs">
                  <button type="button" onClick={() => changeSlide(selectedSlide - 1)} disabled={selectedSlide === 0} className="editor-tool">Previous</button>
                  <span>{selectedSlide + 1} / {slides.length}</span>
                  <button type="button" onClick={() => changeSlide(selectedSlide + 1)} disabled={selectedSlide === slides.length - 1} className="editor-tool">Next</button>
                  <button type="button" onClick={() => setPresentationPaused(paused => !paused)} className="editor-tool">{presentationPaused ? 'Resume' : 'Pause'}</button>
                  <button type="button" onClick={() => setPresentationScreen('black')} className="editor-tool">Black screen</button>
                  <button type="button" onClick={() => setPresentationScreen('white')} className="editor-tool">White screen</button>
                  <button type="button" onClick={() => setPresentationTool(tool => tool === 'laser' ? null : 'laser')} className="editor-tool">Laser</button>
                  <button type="button" onClick={() => setPresentationTool(tool => tool === 'pen' ? null : 'pen')} className="editor-tool">Pen</button>
                  <button type="button" onClick={() => setPresentationTool(tool => tool === 'highlighter' ? null : 'highlighter')} className="editor-tool">Highlight</button>
                  <button type="button" onClick={() => setPresentationInk([])} className="editor-tool">Clear marks</button>
                  <button type="button" onClick={() => setPresenterView(value => !value)} className="editor-tool">{presenterView ? 'Hide notes' : 'Presenter View'}</button>
                  <button type="button" disabled={isRecording && recordingMode !== 'presentation'} onClick={() => void toggleRecording('presentation')} className="editor-tool">{isRecording && recordingMode === 'presentation' ? 'Stop recording' : 'Record show'}</button>
                  <button type="button" disabled={isRecording && recordingMode !== 'narration'} onClick={() => void toggleRecording('narration')} className="editor-tool">{isRecording && recordingMode === 'narration' ? 'Stop narration' : 'Narration'}</button>
                  <button type="button" onClick={endPresentation} className="editor-tool">End show</button>
                </div>
              </main>
              {presenterView && (
                <aside className="w-80 shrink-0 border-l border-white/15 bg-[#111] p-5">
                  <h2 className="text-sm font-semibold">Presenter View</h2>
                  <p className="mt-2 text-xs text-white/50">Slide {selectedSlide + 1} of {slides.length}</p>
                  <h3 className="mt-6 text-xs font-medium text-white/70">Speaker notes</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-white/80">{activeSlide.notes || 'No speaker notes for this slide.'}</p>
                  <p className="mt-6 text-[10px] text-white/40">Use arrow keys to navigate, P to pause, B/W to blank, and Escape to exit.</p>
                </aside>
              )}
            </>
          )}
        </div>
      )}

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
