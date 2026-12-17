import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import HomePage from '@/views/HomePage';
import ExplorePage from '@/views/ExplorePage';
import ProjectsPage from '@/views/ProjectsPage';
import TemplatesPage from '@/views/TemplatesPage';
import EditorPage from '@/views/EditorPage';
import AiBuilderPage from '@/views/AiBuilderPage';
import SearchPage from '@/views/SearchPage';
import AllToolsPage from '@/views/AllToolsPage';
import AcademyPage from '@/views/AcademyPage';
import NotFound from '@/views/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="editor" element={<EditorPage />} />
          <Route path="ai-builder" element={<AiBuilderPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="tools" element={<AllToolsPage />} />
          <Route path="academy" element={<AcademyPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
