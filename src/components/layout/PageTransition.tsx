import { useLocation } from 'react-router-dom';

/**
 * Wraps each page with a CSS entrance animation on every route change.
 * Uses `key={pathname}` so React remounts the div and replays the animation.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="flex-1 flex flex-col overflow-hidden min-h-0 page-enter">
      {children}
    </div>
  );
}
