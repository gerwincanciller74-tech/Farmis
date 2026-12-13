import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FarmProvider } from './context/FarmContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AppLayout } from './components/layout/AppLayout';
import { Loading } from './components/ui/Loading';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { FarmsPage } from './pages/FarmsPage';
import { FarmDetailPage } from './pages/FarmDetailPage';
import { CropsLivestockPage } from './pages/CropsLivestockPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { InventoryPage } from './pages/InventoryPage';
import { FinancialsPage } from './pages/FinancialsPage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';

const AppContent: React.FC = () => {
  const { user, loading, isAdmin } = useAuth();
  const { t } = useLanguage();
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname === '/' ? '/dashboard' : window.location.pathname;
  });
  const [inspectingFarmId, setInspectingFarmId] = useState<number | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname === '/' ? '/dashboard' : window.location.pathname;
      setCurrentPath(path);
      setInspectingFarmId(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    setInspectingFarmId(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loading message={t.auth.startingSystem} />
      </div>
    );
  }

  // Unauthenticated view
  if (!user) {
    return <LoginPage />;
  }

  // Handle route rendering
  const renderPage = () => {
    // Farm inspection override
    if (inspectingFarmId) {
      return (
        <FarmDetailPage
          farmId={inspectingFarmId}
          onBack={() => setInspectingFarmId(null)}
          onNavigateTab={navigate}
        />
      );
    }

    switch (currentPath) {
      case '/':
      case '/dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case '/farms':
        return <FarmsPage onInspectFarm={(id) => setInspectingFarmId(id)} />;
      case '/crops-livestock':
        return <CropsLivestockPage />;
      case '/activities':
        return <ActivitiesPage />;
      case '/inventory':
        return <InventoryPage />;
      case '/financials':
        return <FinancialsPage />;
      case '/reports':
        return <ReportsPage />;
      case '/admin/users':
        return isAdmin ? <AdminUsersPage /> : <DashboardPage onNavigate={navigate} />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <FarmProvider>
      <AppLayout activePath={currentPath} onNavigate={navigate}>
        {renderPage()}
      </AppLayout>
    </FarmProvider>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
