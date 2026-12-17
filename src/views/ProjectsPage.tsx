import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Share2, Search, Heart, History, FolderOpen, Upload, Trash2, Users,
  MoreHorizontal, ChevronDown, Lock, Check, X
} from 'lucide-react';
import templatePreview1 from '@/assets/template-preview-1.jpg';
import templatePreview2 from '@/assets/template-preview-2.jpg';

const sidebarItems = [
  { icon: FolderOpen, label: 'All projects' },
  { icon: History, label: 'All assets' },
  { icon: Users, label: 'All spaces' },
  { icon: Heart, label: 'Favorites' },
  { icon: Upload, label: 'Uploads' },
  { icon: Trash2, label: 'Trash' },
];

const projectsList = [
  { name: 'Personal project', color: '#facc15', locked: false },
  { name: 'Team project', color: '#a78bfa', team: true },
];

const recentAssets = [
  { img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop', label: 'Q3 Pitch Deck' },
  { img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=300&fit=crop', label: 'Sales Deck v2' },
  { img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop', label: 'Research Report' },
  { img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop', label: 'Product Launch' },
  { img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop', label: 'Annual Report' },
  { img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=300&fit=crop', label: 'Onboarding Kit' },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const uploadRef = useRef<HTMLInputElement>(null);
  const [activeSection, setActiveSection] = useState('All projects');
  const [hoveredAsset, setHoveredAsset] = useState<number | null>(null);
  const [projectSearchOpen, setProjectSearchOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [recentProjectsOpen, setRecentProjectsOpen] = useState(true);
  const [recentAssetsOpen, setRecentAssetsOpen] = useState(true);
  const [openAssetMenu, setOpenAssetMenu] = useState<number | null>(null);
  const [openProjectMenu, setOpenProjectMenu] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const filteredProjects = projectsList.filter(project =>
    project.name.toLowerCase().includes(projectSearch.trim().toLowerCase())
  );

  const getSectionAssets = () => {
    if (activeSection === 'Favorites') return recentAssets.filter((_, i) => [0, 2, 4].includes(i));
    if (activeSection === 'Uploads') return recentAssets.filter((_, i) => [1, 3, 5].includes(i));
    if (activeSection === 'Trash') return [];
    if (activeSection === 'All assets') return recentAssets;
    return recentAssets;
  };

  const sectionAssets = getSectionAssets();

  const createProject = () => {
    if (!newProjectName.trim()) return;
    setShowNewProject(false);
    setNewProjectName('');
    navigate('/editor');
  };

  const shareProjects = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setShareCopied(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <input
        ref={uploadRef}
        type="file"
        accept=".ppt,.pptx,.pdf"
        multiple
        className="hidden"
        onChange={event => {
          if (event.target.files?.length) setActiveSection('Uploads');
        }}
      />
      {/* Secondary Sidebar */}
      <div className="w-64 border-r border-gray-100 bg-white shrink-0 flex flex-col py-4">
        <div className="px-4 mb-2">
          <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-3">Navigation</p>
        </div>
        {sidebarItems.map(({ icon: Icon, label }) => (
          <button
            key={label}
            onClick={() => {
              if (label === 'Uploads') {
                uploadRef.current?.click();
              }
              setActiveSection(label);
            }}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
              activeSection === label
                ? 'text-gray-900 bg-gray-100 font-medium'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            <Icon size={16} strokeWidth={1.8} />
            {label}
          </button>
        ))}

        <div className="h-px bg-gray-100 mx-4 my-3" />

        <div className="px-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Projects</p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setProjectSearchOpen(value => !value)}
                title="Search projects"
                className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
              >
                <Search size={13} className="text-gray-400" />
              </button>
              <button
                onClick={() => setShowNewProject(true)}
                title="Create project"
                className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
              >
                <Plus size={13} className="text-gray-400" />
              </button>
            </div>
          </div>
          {projectSearchOpen && (
            <div className="relative mb-2">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                autoFocus
                value={projectSearch}
                onChange={event => setProjectSearch(event.target.value)}
                placeholder="Search projects"
                className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-gray-200 text-xs outline-none"
              />
              {projectSearch && (
                <button
                  onClick={() => setProjectSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                  title="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}
          {filteredProjects.map(p => (
            <button
              key={p.name}
              onClick={() => {
                setActiveSection('All projects');
                navigate(p.team ? '/projects' : '/projects');
              }}
              className="w-full flex items-center justify-between py-2 px-1 rounded-lg hover:bg-gray-50 cursor-pointer group transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm" style={{ background: p.color }} />
                <span className="text-sm text-gray-700">{p.name}</span>
              </div>
              {p.team && <Users size={13} className="text-gray-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-gray-100 bg-white shrink-0">
          <h1 className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Projects</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={shareProjects}
              title="Copy project link"
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              {shareCopied ? <Check size={15} className="text-green-600" /> : <Share2 size={15} className="text-gray-600" />}
            </button>
            <button
              onClick={() => navigate('/projects')}
              title="Account"
              className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold"
            >
              A
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto main-content px-6 py-6">
          {/* Recent Projects */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setRecentProjectsOpen(value => !value)}
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 hover:text-gray-600 transition-colors"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              {activeSection === 'All projects' ? 'Recent projects' : activeSection}
              <ChevronDown size={14} className={`transition-transform ${recentProjectsOpen ? '' : '-rotate-90'}`} />
            </button>
            <button
              onClick={() => setActiveSection('All projects')}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
            >
              All projects <span className="ml-1">›</span>
            </button>
          </div>

          {recentProjectsOpen && <div className="grid grid-cols-3 gap-4 mb-8">
            {/* New Project Card */}
            <button
              onClick={() => navigate('/editor')}
              className="animate-card aspect-[4/3] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-gray-400 hover:bg-gray-50 transition-all group"
            >
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus size={20} color="white" />
              </div>
              <p className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>New project</p>
              <p className="text-xs text-gray-400 text-center px-4">Organize and share your assets</p>
            </button>

            {/* Personal Project Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => navigate('/editor')}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') navigate('/editor');
              }}
              className="text-left aspect-[4/3] rounded-2xl relative overflow-hidden cursor-pointer group"
            >
              <img src={templatePreview2.src} alt="Personal" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-3 left-3">
                <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center">
                  <Lock size={10} color="white" />
                </div>
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <p className="text-white text-sm font-bold" style={{ fontFamily: 'Manrope, sans-serif' }}>Personal</p>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenProjectMenu(openProjectMenu === 'Personal' ? null : 'Personal');
                  }}
                  title="Personal project menu"
                  className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal size={14} color="white" />
                </button>
              </div>
              {openProjectMenu === 'Personal' && (
                <div className="absolute bottom-12 right-3 z-10 rounded-lg bg-white p-1 shadow-lg">
                  <button onClick={(event) => { event.stopPropagation(); navigate('/editor'); }} className="block px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">Open project</button>
                </div>
              )}
            </div>

            {/* Team Project Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => navigate('/editor')}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') navigate('/editor');
              }}
              className="text-left aspect-[4/3] rounded-2xl relative overflow-hidden cursor-pointer group"
            >
              <img src={templatePreview1.src} alt="Team" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <p className="text-white text-sm font-bold" style={{ fontFamily: 'Manrope, sans-serif' }}>Team project</p>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenProjectMenu(openProjectMenu === 'Team' ? null : 'Team');
                  }}
                  title="Team project menu"
                  className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal size={14} color="white" />
                </button>
              </div>
              {openProjectMenu === 'Team' && (
                <div className="absolute bottom-12 right-3 z-10 rounded-lg bg-white p-1 shadow-lg">
                  <button onClick={(event) => { event.stopPropagation(); navigate('/editor'); }} className="block px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">Open project</button>
                  <button onClick={(event) => { event.stopPropagation(); navigate('/projects'); }} className="block px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded">Manage members</button>
                </div>
              )}
            </div>
          </div>}

          {/* Recent Assets */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setRecentAssetsOpen(value => !value)}
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 hover:text-gray-600 transition-colors"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              {activeSection === 'All assets' || activeSection === 'Uploads' || activeSection === 'Favorites' || activeSection === 'Trash'
                ? activeSection
                : 'Recent assets'}
              <ChevronDown size={14} className={`transition-transform ${recentAssetsOpen ? '' : '-rotate-90'}`} />
            </button>
            <button
              onClick={() => setActiveSection('All assets')}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
            >
              All assets <span className="ml-1">›</span>
            </button>
          </div>

          {recentAssetsOpen && (
          <div className="grid grid-cols-3 gap-4">
            {sectionAssets.map((asset, i) => (
              <button
                key={`${asset.label}-${i}`}
                className="text-left animate-card aspect-[4/3] rounded-xl overflow-hidden cursor-pointer relative group"
                onMouseEnter={() => setHoveredAsset(i)}
                onMouseLeave={() => setHoveredAsset(null)}
                onClick={() => navigate('/editor')}
              >
                <img
                  src={asset.img}
                  alt={asset.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-200 ${hoveredAsset === i ? 'opacity-100' : 'opacity-0'}`} />
                <div className={`absolute bottom-2 left-2 right-2 transition-opacity duration-200 ${hoveredAsset === i ? 'opacity-100' : 'opacity-0'}`}>
                  <p className="text-white text-xs font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>{asset.label}</p>
                </div>
                {openAssetMenu === i && (
                  <div className="absolute top-2 right-2 z-10 rounded-lg bg-white p-1 shadow-lg" onClick={event => event.stopPropagation()}>
                    <button onClick={() => navigate('/editor')} className="block px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded w-full text-left">Open</button>
                    <button onClick={() => setOpenAssetMenu(null)} className="block px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 rounded w-full text-left">Close</button>
                  </div>
                )}
              </button>
            ))}
            {sectionAssets.length === 0 && (
              <div className="col-span-3 rounded-2xl border border-dashed border-gray-200 py-12 text-center">
                <Trash2 size={22} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm font-semibold text-gray-700">Trash is empty</p>
                <p className="text-xs text-gray-400 mt-1">Deleted assets will appear here.</p>
              </div>
            )}
          </div>
          )}
        </div>
      </div>
      {showNewProject && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-6" onClick={() => setShowNewProject(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Create new project</h2>
              <button onClick={() => setShowNewProject(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100" title="Close">
                <X size={15} />
              </button>
            </div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5" htmlFor="project-name">Project name</label>
            <input
              id="project-name"
              autoFocus
              value={newProjectName}
              onChange={event => setNewProjectName(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') createProject();
              }}
              placeholder="Enter project name"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-gray-100"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowNewProject(false)} className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button
                onClick={createProject}
                disabled={!newProjectName.trim()}
                className="px-3 py-2 text-sm font-semibold text-white bg-gray-900 rounded-lg disabled:opacity-40"
              >
                Create project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
