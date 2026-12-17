import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronUp, Presentation, Image, Video, Music, Box, FolderPlus, LayoutTemplate
} from 'lucide-react';

interface Props {
  onClose: () => void;
  collapsed?: boolean;
}

const items = [
  { icon: Image, label: 'Slide', color: '#a78bfa' },
  { icon: Presentation, label: 'Presentation', color: '#34d399' },
  { icon: Video, label: 'Video Slide', color: '#4ade80' },
  { icon: Music, label: 'Narration', color: '#38bdf8' },
  { icon: Box, label: '3D Slide', color: '#fb923c' },
];

export default function CreateDropdown({ onClose, collapsed = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={`absolute ${collapsed ? 'left-12' : 'left-full ml-2'} top-0 z-50 w-52 bg-white rounded-xl shadow-2xl border border-black/8 py-2 overflow-hidden`}
    >
      {/* Personal project header */}
      <div className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-gray-50 rounded-lg mx-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-sm bg-yellow-400 shrink-0" />
          <span className="text-sm font-medium text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>Personal</span>
        </div>
        <ChevronUp size={14} className="text-gray-400" />
      </div>

      <div className="h-px bg-gray-100 mx-3 my-1" />

      {items.map(({ icon: Icon, label, color }) => (
        <button
          key={label}
          onClick={() => { navigate('/editor'); onClose(); }}
          className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left"
        >
          <Icon size={16} style={{ color }} strokeWidth={1.8} />
          <span className="text-sm text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>{label}</span>
        </button>
      ))}

      <div className="h-px bg-gray-100 mx-3 my-1" />

      <button
        onClick={() => { navigate('/projects'); onClose(); }}
        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left"
      >
        <FolderPlus size={16} className="text-gray-500" strokeWidth={1.8} />
        <span className="text-sm text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>New project</span>
      </button>

      <button
        onClick={() => { navigate('/templates'); onClose(); }}
        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left"
      >
        <LayoutTemplate size={16} className="text-gray-500" strokeWidth={1.8} />
        <span className="text-sm text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>Slide templates</span>
      </button>
    </div>
  );
}
