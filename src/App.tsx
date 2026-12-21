import { useEffect, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { ApplicationModal } from './components/ApplicationModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import type { InternshipRole } from './data/internships';
import { RouterProvider, useRouter } from './lib/router';
import { CulturePage } from './pages/CulturePage';
import { HomePage } from './pages/HomePage';
import { ProcessPage } from './pages/ProcessPage';
import { RolesPage } from './pages/RolesPage';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Internships — Nexora Private Limited',
  '/roles': 'Open Roles — Nexora Private Limited',
  '/culture': "What You'll Build — Nexora Private Limited",
  '/process': 'Process & FAQ — Nexora Private Limited',
};

function AppShell() {
  const { pathname, navigate } = useRouter();
  const isAdminRoute = pathname.startsWith('/admin');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<InternshipRole | null>(null);

  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Admin — Nexora Private Limited';
      return;
    }

    document.title = PAGE_TITLES[pathname] ?? PAGE_TITLES['/'];
  }, [isAdminRoute, pathname]);

  // Redirect unknown public paths back to home cleanly
  useEffect(() => {
    if (isAdminRoute) return;
    if (!Object.prototype.hasOwnProperty.call(PAGE_TITLES, pathname)) {
      navigate('/', { replace: true });
    }
  }, [isAdminRoute, navigate, pathname]);

  if (isAdminRoute) {
    return <AdminPage />;
  }

  const openModalForRole = (role: InternshipRole | null) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const renderPage = () => {
    switch (pathname) {
      case '/roles':
        return <RolesPage onSelectRole={(role) => openModalForRole(role)} />;
      case '/culture':
        return <CulturePage onApplyClick={() => openModalForRole(null)} />;
      case '/process':
        return <ProcessPage onApplyClick={() => openModalForRole(null)} />;
      case '/':
      default:
        return (
          <HomePage
            onSelectRole={(role) => openModalForRole(role)}
            onApplyClick={() => openModalForRole(null)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar onApplyClick={() => openModalForRole(null)} />

      <main>{renderPage()}</main>

      <Footer onApplyClick={() => openModalForRole(null)} />

      <ApplicationModal
        isOpen={isModalOpen}
        initialRole={selectedRole}
        onClose={closeModal}
      />
    </div>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
