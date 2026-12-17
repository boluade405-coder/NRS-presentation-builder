import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Search, LayoutGrid, Compass, Layout, Grid3X3,
  Bell, GraduationCap, MoreHorizontal, Plus, PanelLeftClose, PanelLeftOpen,
  MessageSquare
} from 'lucide-react';
import CreateDropdown from '@/components/features/CreateDropdown';
import NotificationsPanel from '@/components/features/NotificationsPanel';
import {
  AI_CHAT_SESSIONS_UPDATED_EVENT,
  createAiChatSession,
  readAiChatSessions,
  type AiChatSession,
} from '@/data/aiChatSessions';

const navItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Search, label: 'Search', path: '/search' },
  { icon: LayoutGrid, label: 'All Tools', path: '/tools' },
  { icon: Compass, label: 'Explore', path: '/explore' },
  { icon: Layout, label: 'Projects', path: '/projects' },
  { icon: Grid3X3, label: 'Editor', path: '/editor' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifBadge] = useState(6);
  const [chatSessions, setChatSessions] = useState<AiChatSession[]>([]);
  const [chatHistoryError, setChatHistoryError] = useState('');
  const itemWidthClass = isCollapsed ? 'w-10 justify-center' : 'w-full justify-start gap-3 px-3';
  const toggleSidebar = () => {
    if (!isCollapsed) {
      setShowCreate(false);
      setShowNotifications(false);
    }
    setIsCollapsed(value => !value);
  };

  useEffect(() => {
    const refreshChatSessions = () => {
      try {
        setChatSessions(readAiChatSessions());
        setChatHistoryError('');
      } catch (cause) {
        setChatHistoryError(cause instanceof Error ? cause.message : 'Could not load saved chats.');
      }
    };

    refreshChatSessions();
    window.addEventListener(AI_CHAT_SESSIONS_UPDATED_EVENT, refreshChatSessions);
    window.addEventListener('storage', refreshChatSessions);
    return () => {
      window.removeEventListener(AI_CHAT_SESSIONS_UPDATED_EVENT, refreshChatSessions);
      window.removeEventListener('storage', refreshChatSessions);
    };
  }, []);

  const startNewChat = () => {
    try {
      const session = createAiChatSession();
      navigate(`/chat/${session.id}`);
    } catch (cause) {
      setChatHistoryError(cause instanceof Error ? cause.message : 'Could not start a new chat.');
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`group/sidebar relative z-30 flex flex-col ${isCollapsed ? 'items-center w-10' : 'items-stretch w-60'} h-full bg-white border-r border-black/10 py-3 shrink-0 transition-[width] duration-300 ease-in-out`}>
        <div className={`flex w-full items-center ${isCollapsed ? 'flex-col gap-2 mb-4' : 'justify-end px-3 mb-4'}`}>
          <button
            onClick={toggleSidebar}
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all ${
              isCollapsed
                ? 'opacity-100'
                : 'opacity-0 pointer-events-none group-hover/sidebar:opacity-100 group-hover/sidebar:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto'
            }`}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {!isCollapsed && (
          <>
            {/* Create Button */}
            <div className="relative mb-2 w-full px-3">
              <button
                onClick={() => setShowCreate(v => !v)}
                className="h-10 w-full rounded-xl bg-[#B91C1C] px-3 flex items-center justify-center gap-2 hover:bg-[#991B1B] transition-all shadow-lg text-white"
                aria-label="Create new"
              >
                <Plus size={18} strokeWidth={2.5} />
                <span className="text-sm font-medium">Create new</span>
              </button>
              {showCreate && (
                <CreateDropdown collapsed={isCollapsed} onClose={() => setShowCreate(false)} />
              )}
            </div>

            {/* Divider */}
            <div className="my-2 flex w-full px-3">
              <div className="h-px w-full bg-black/10" />
            </div>

            {/* Nav Items */}
            <nav className="flex w-full flex-1 flex-col gap-1 px-3">
              {navItems.map(({ icon: Icon, label, path }) => {
                const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
                return (
                  <button
                    key={path}
                    onClick={() => navigate(path)}
                    title={label}
                    aria-current={active ? 'page' : undefined}
                    className={`h-10 rounded-lg flex items-center transition-all group ${itemWidthClass} ${
                      active
                        ? 'bg-gray-100 text-[#0d1310]'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span className="truncate text-sm">{label}</span>
                  </button>
                );
              })}
            </nav>

            <section className="shrink-0 px-3 pb-2" aria-label="Saved chats">
              <div className="mb-1 flex items-center justify-between px-1">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Recent chats</h2>
                <button
                  type="button"
                  onClick={startNewChat}
                  title="New chat"
                  aria-label="New chat"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                >
                  <Plus size={15} />
                </button>
              </div>
              {chatHistoryError ? (
                <p role="alert" className="px-1 py-2 text-xs text-red-700">{chatHistoryError}</p>
              ) : (
                <div className="max-h-40 space-y-0.5 overflow-y-auto">
                  {chatSessions.slice(0, 6).map(session => {
                    const active = location.pathname === `/chat/${session.id}`;
                    return (
                      <button
                        key={session.id}
                        type="button"
                        onClick={() => navigate(`/chat/${session.id}`)}
                        title={session.title}
                        className={`flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-xs transition-colors ${
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      >
                        <MessageSquare size={14} className="shrink-0" />
                        <span className="truncate">{session.title}</span>
                      </button>
                    );
                  })}
                  {chatSessions.length === 0 && (
                    <p className="px-1 py-2 text-xs text-gray-400">Your saved chats will appear here.</p>
                  )}
                </div>
              )}
            </section>

            {/* Divider */}
            <div className="my-2 flex w-full px-3">
              <div className="h-px w-full bg-black/10" />
            </div>

            {/* Bottom Icons */}
            <div className="flex w-full flex-col gap-1 px-3">
              {/* Bell */}
              <button
                onClick={() => setShowNotifications(v => !v)}
                title="Notifications"
                aria-label="Notifications"
                className={`h-10 rounded-lg flex items-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all relative ${itemWidthClass}`}
              >
                <Bell size={18} strokeWidth={1.8} />
                <span className="truncate text-sm">Notifications</span>
                {notifBadge > 0 && (
                  <span className="absolute top-1.5 left-7 w-4 h-4 rounded-full bg-[#B91C1C] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                    {notifBadge}
                  </span>
                )}
              </button>

              <button
                onClick={() => navigate('/academy')}
                title="Public Presentations"
                className={`h-10 rounded-lg flex items-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all ${itemWidthClass}`}>
                <GraduationCap size={18} strokeWidth={1.8} />
                <span className="truncate text-sm">Public Presentations</span>
              </button>

              <button title="More" className={`h-10 rounded-lg flex items-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all ${itemWidthClass}`}>
                <MoreHorizontal size={18} strokeWidth={1.8} />
                <span className="truncate text-sm">More</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Notifications Panel */}
      {showNotifications && !isCollapsed && (
        <NotificationsPanel left={isCollapsed ? 80 : 248} onClose={() => setShowNotifications(false)} />
      )}
    </>
  );
}
