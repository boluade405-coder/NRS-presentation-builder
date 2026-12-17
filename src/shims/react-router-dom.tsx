'use client';

import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export function BrowserRouter({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Routes({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Route(_props: {
  path?: string;
  index?: boolean;
  element?: ReactNode;
  children?: ReactNode;
}) {
  return null;
}

export function Outlet({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function useNavigate() {
  const router = useRouter();
  return (to: string | number) => {
    if (typeof to === 'number') {
      if (to < 0) router.back();
      else router.forward();
      return;
    }
    router.push(to);
  };
}

export function useLocation() {
  return { pathname: usePathname() };
}
