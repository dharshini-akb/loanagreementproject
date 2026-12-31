import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { DemoStoreProvider } from './hooks/useDemoStore';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import AnalysisPage from './pages/AnalysisPage';
import ChatbotPage from './pages/ChatbotPage';

/**
 * Main application routes.
 * Uses React Router v6 + Framer Motion AnimatePresence for smooth route transitions.
 * MotionConfig respects the user's system reduced-motion preference globally.
 */
export default function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <DemoStoreProvider>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Dashboard Workspace Layout with Collapsible Sidebar */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/chatbot" element={<ChatbotPage />} />
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </DemoStoreProvider>
    </MotionConfig>
  );
}
