'use client';

import MainLayout from '../src/components/layout/MainLayout';

export default function Template({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
