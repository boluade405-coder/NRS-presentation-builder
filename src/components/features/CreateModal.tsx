import { useState } from 'react';
import { X, Search, Pin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  onClose: () => void;
}

const tabs = ['Slides', 'Video', 'Audio', 'Design', '3D', 'Flows', 'AI Tools', 'Integrations'];

const toolsByTab: Record<string, { icon: string; name: string; desc: string; pinned?: boolean }[]> = {
  Slides: [
    { icon: '🖼️', name: 'Slide Generator', desc: 'Create slides from text prompts', pinned: true },
    { icon: '✏️', name: 'Slide Editor', desc: 'Edit and modify existing slides' },
    { icon: '💬', name: 'AI Assistant', desc: 'Chat, create, and edit with AI' },
    { icon: '🔍', name: 'Slide Enhancer', desc: 'Enhance resolution and detail' },
    { icon: '🎬', name: 'Animated Slide', desc: 'Generate animated compositions' },
    { icon: '🔀', name: 'Variations', desc: 'Create variations of a slide' },
    { icon: '🎨', name: 'Theme Changer', desc: 'Apply new themes and color palettes' },
    { icon: '📐', name: 'Change Layout', desc: 'Adjust slide structure and layout' },
    { icon: '📦', name: 'Mockup Preview', desc: 'Preview slides in mockup frames' },
    { icon: '🖌️', name: 'Recolor', desc: 'Change colors and atmosphere' },
  ],
  Video: [
    { icon: '🎥', name: 'Video Generator', desc: 'Generate video from text' },
    { icon: '✂️', name: 'Video Editor', desc: 'Edit and trim video content' },
    { icon: '🎞️', name: 'Animation Builder', desc: 'Build slide animations' },
    { icon: '📹', name: 'Screen Recorder', desc: 'Record your presentation' },
  ],
  Audio: [
    { icon: '🎙️', name: 'Narration AI', desc: 'Add AI voice narration' },
    { icon: '🎵', name: 'Background Music', desc: 'Add background music to slides' },
    { icon: '🔊', name: 'Sound Effects', desc: 'Insert contextual sound effects' },
  ],
  Design: [
    { icon: '🎨', name: 'Design Studio', desc: 'Full design canvas editor' },
    { icon: '🖍️', name: 'Brand Kit', desc: 'Apply your brand guidelines' },
    { icon: '📊', name: 'Chart Builder', desc: 'Create beautiful data charts' },
    { icon: '🖼️', name: 'Asset Library', desc: 'Browse design assets' },
  ],
  '3D': [
    { icon: '🧊', name: '3D Slide', desc: 'Create 3D presentation slides' },
    { icon: '🌐', name: '3D Scene', desc: 'Build immersive 3D backgrounds' },
  ],
  Flows: [
    { icon: '⚡', name: 'Automation Flow', desc: 'Automate slide generation flows' },
    { icon: '🔗', name: 'Presentation Chain', desc: 'Chain AI tools for complex decks' },
  ],
  'AI Tools': [
    { icon: '🤖', name: 'AI Outline Writer', desc: 'Generate full presentation outlines' },
    { icon: '✨', name: 'AI Image Filler', desc: 'Auto-fill slides with AI images' },
    { icon: '📝', name: 'Content Rewriter', desc: 'Rewrite slide text with AI' },
    { icon: '🧠', name: 'Smart Summarizer', desc: 'Summarize content into key points' },
  ],
  Integrations: [
    { icon: '🔌', name: 'PowerPoint Export', desc: 'Export to .pptx format' },
    { icon: '📎', name: 'Google Slides', desc: 'Sync with Google Slides' },
    { icon: '🖥️', name: 'Figma Plugin', desc: 'Use NRS AI inside Figma' },
    { icon: '📡', name: 'API Access', desc: 'Integrate via REST API' },
  ],
};

export default function CreateModal({ onClose }: Props) {
  const [activeTab, setActiveTab] = useState('Slides');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const tools = (toolsByTab[activeTab] || []).filter(
    t => !query || t.name.toLowerCase().includes(query.toLowerCase()) || t.desc.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: 'DM Sans, sans-serif' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-6 pb-4">
          <h2 className="text-xl font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Create new
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Tab bar + Search */}
        <div className="flex items-center justify-between px-7 pb-4 gap-4">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-gray-200 text-gray-900'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search for tools and flows"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 rounded-full w-52 focus:outline-none focus:ring-2 focus:ring-gray-200 bg-gray-50"
            />
          </div>
        </div>

        {/* Tools Grid */}
        <div className="px-7 pb-7 grid grid-cols-3 gap-1">
          {tools.map(tool => (
            <button
              key={tool.name}
              onClick={() => { navigate('/editor'); onClose(); }}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#eef0ff] transition-colors group text-left relative"
            >
              <div className="w-9 h-9 rounded-xl bg-[#eef0ff] flex items-center justify-center text-lg shrink-0 group-hover:bg-[#dde0ff] transition-colors">
                {tool.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {tool.name}
                </p>
                <p className="text-xs text-gray-500 leading-relaxed mt-0.5 line-clamp-1">{tool.desc}</p>
              </div>
              {tool.pinned && (
                <Pin size={12} className="text-gray-400 shrink-0 mt-0.5" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
