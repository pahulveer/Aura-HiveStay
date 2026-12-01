import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuraHiveProvider } from './context/AuraHiveContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { LoginModal } from './components/LoginModal';
import { ConstellationBg } from './components/ConstellationBg';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { StaysPortalPage } from './pages/StaysPortalPage';
import { GiveBackPage } from './pages/GiveBackPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { PortalDashboardPage } from './pages/PortalDashboardPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <AuraHiveProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="relative min-h-screen flex flex-col bg-[#0B1120] text-[#F5F0E6]">
          <ConstellationBg global />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/stays" element={<StaysPortalPage />} />
                <Route path="/give-back" element={<GiveBackPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="/portal/tenant"
                  element={<PortalDashboardPage requiredRole="student" />}
                />
                <Route
                  path="/portal/owner"
                  element={<PortalDashboardPage requiredRole="owner" />}
                />
                <Route path="/portal/host" element={<Navigate to="/portal/owner" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <LoginModal />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </AuraHiveProvider>
  );
}

export default App;
