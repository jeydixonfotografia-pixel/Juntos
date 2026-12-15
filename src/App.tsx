import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { CartProvider } from './context/CartContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactPage } from './pages/ContactPage';
import { CustomerAccountPage } from './pages/CustomerAccountPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { buildWhatsAppUrl } from './utils/format';

const ScrollHandler: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { trackVisit } = useStore();

  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      trackVisit();
    }
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

const AppLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6FA] text-[#241B30] relative overflow-x-clip">
      {/* Ambient Lavender Orbs so Liquid Glass surfaces refract soft color */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 rounded-full bg-[#D6C5EC]/45 blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full bg-[#B59AD6]/30 blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#D6C5EC]/35 blur-3xl -z-10"
      />

      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/producto/:slug" element={<ProductDetailPage />} />
          <Route path="/nosotros" element={<AboutPage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/mi-cuenta" element={<CustomerAccountPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />

      {/* Floating 3D WhatsApp Button */}
      <a
        href={buildWhatsAppUrl(
          'Hola Juntos 💌, necesito ayuda para elegir o personalizar un detalle.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Asesoría por WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-[0_10px_25px_rgba(37,211,102,0.45)] hover:-translate-y-1 transition-all"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <CartProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollHandler />
          <AppLayout />
        </BrowserRouter>
      </CartProvider>
    </StoreProvider>
  );
}

export default App;
