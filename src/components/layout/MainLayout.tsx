import Sidebar from './Sidebar';
import PageTransition from './PageTransition';

export default function MainLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden light-section bg-white">
        <PageTransition>
          {children}
        </PageTransition>
      </div>
    </div>
  );
}
