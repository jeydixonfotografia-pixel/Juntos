import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CalendarHeart,
  CheckCircle2,
  Download,
  Globe,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AnalyticsModule } from '../components/admin/AnalyticsModule';
import { CategoriesModule } from '../components/admin/CategoriesModule';
import { OrdersModule } from '../components/admin/OrdersModule';
import { ProductsModule } from '../components/admin/ProductsModule';
import { useStore } from '../context/StoreContext';

type AdminTab = 'analytics' | 'products' | 'orders' | 'categories';

const AUTH_KEY = 'juntos_admin_session_v1';
const GH_TOKEN_KEY = 'juntos_gh_publish_token_v1';

export const AdminPage: React.FC = () => {
  const {
    hasUnpublishedChanges,
    isAutoPublishing,
    lastPublishError,
    publishToGitHub,
    exportStoreJson,
  } = useStore();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'active';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [ghToken, setGhToken] = useState<string>(() => {
    try {
      return localStorage.getItem(GH_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setPublishStatus(null);
    try {
      localStorage.setItem(GH_TOKEN_KEY, ghToken.trim());
    } catch {
      // Ignore
    }
    const res = await publishToGitHub(ghToken);
    setPublishing(false);
    if (res.ok) {
      setPublishStatus({
        type: 'ok',
        text: '¡Publicado! GitHub Pages se actualizará en ~45 segundos para todos los usuarios.',
      });
    } else {
      setPublishStatus({
        type: 'err',
        text: res.error || 'No se pudo publicar en GitHub.',
      });
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportStoreJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'store-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoginSuccess = () => {
    try {
      localStorage.setItem(AUTH_KEY, 'active');
    } catch {
      // Ignore
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore
    }
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'analytics', label: 'Resumen y Analíticas', icon: BarChart3 },
    { id: 'products', label: 'Gestión de Productos', icon: Package },
    { id: 'orders', label: 'Pedidos Recibidos', icon: ShoppingBag },
    { id: 'categories', label: 'Categorías y Fechas', icon: CalendarHeart },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2DBF0] p-5">
      {/* Brand */}
      <div className="flex items-center justify-between pb-5 border-b border-[#E8E2F3]">
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 36 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-7 h-5 text-[#8A65B3]"
            aria-hidden="true"
          >
            <circle cx="13" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
            <circle cx="23" cy="12" r="8.5" stroke="#B59AD6" strokeWidth="1.9" />
          </svg>
          <div>
            <span className="font-editorial text-2xl font-semibold text-[#241B30] leading-none block">
              Juntos
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8A65B3]">
              Admin Panel
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5E546B]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-5 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#EFE8F8] text-[#8A65B3]'
                  : 'text-[#5E546B] hover:bg-[#EEEBF5] hover:text-[#241B30]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="pt-4 border-t border-[#E8E2F3] space-y-2">
        <button
          type="button"
          onClick={() => {
            setPublishStatus(null);
            setPublishModalOpen(true);
            setSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            isAutoPublishing
              ? 'bg-amber-50 text-amber-800 border border-amber-200'
              : hasUnpublishedChanges
                ? 'bg-[#8A65B3] hover:bg-[#6B4791] text-white shadow-sm'
                : 'bg-[#EFE8F8] hover:bg-[#D6C5EC] text-[#6B4791]'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>
            {isAutoPublishing
              ? 'Auto-publicando...'
              : hasUnpublishedChanges
                ? 'Conectar Auto-Publicación'
                : 'Auto-Publicación Activa'}
          </span>
        </button>

        <Link
          to="/"
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#EEEBF5] hover:bg-[#E2DBF0] text-[#241B30] text-xs font-bold transition-colors"
        >
          <span>Ver Tienda en Vivo</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#5E546B] hover:bg-rose-50 hover:text-rose-700 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EEEBF5]/55 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#241B30]/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#E2DBF0] px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg text-[#241B30]"
            aria-label="Abrir menú lateral"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-editorial text-xl font-semibold text-[#241B30]">
            Juntos Admin
          </span>
          <Link to="/" className="text-xs font-bold text-[#8A65B3]">
            Tienda ↗
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isAutoPublishing && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-amber-900 font-semibold">
              Sincronizando tus cambios automáticamente con GitHub...
            </div>
          )}

          {lastPublishError && (
            <div className="mb-6 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-rose-800 font-semibold">
              No se pudo auto-publicar: {lastPublishError}
            </div>
          )}

          {hasUnpublishedChanges && !isAutoPublishing && (
            <div className="mb-6 bg-[#EFE8F8] border border-[#D6C5EC] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#241B30]">
                <strong>Auto-publicación pendiente:</strong> Conecta tu Token de GitHub una sola
                vez para que cada cambio que guardes se publique automáticamente para todos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPublishStatus(null);
                  setPublishModalOpen(true);
                }}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs font-bold transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                Conectar Ahora
              </button>
            </div>
          )}

          {activeTab === 'analytics' && <AnalyticsModule />}
          {activeTab === 'products' && <ProductsModule />}
          {activeTab === 'orders' && <OrdersModule />}
          {activeTab === 'categories' && <CategoriesModule />}
        </main>
      </div>

      {/* Global Publish to GitHub Pages Modal */}
      {publishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241B30]/50 backdrop-blur-xs">
          <div className="bg-[#F7F6FA] w-full max-w-lg rounded-3xl border border-[#E2DBF0] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E2DBF0]">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#8A65B3]" />
                <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
                  Publicar Cambios en la Web
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="p-2 rounded-full text-[#5E546B] hover:bg-[#EFE8F8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-[#5E546B] leading-relaxed">
                Para que <strong>todos los usuarios normales</strong> vean tus productos nuevos o
                precios editados desde cualquier celular, conecta una sola vez tu{' '}
                <strong>Token de GitHub</strong> (se guarda solo en este navegador):
              </p>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                  GitHub Personal Access Token (con permiso Contents: Read & Write)
                </label>
                <input
                  type="password"
                  value={ghToken}
                  onChange={(e) => setGhToken(e.target.value)}
                  placeholder="ghp_... o github_pat_..."
                  className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-white text-sm focus:outline-none focus:border-[#8A65B3]"
                />
              </div>

              {publishStatus && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
                    publishStatus.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {publishStatus.type === 'ok' && (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{publishStatus.text}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={publishing}
                  className="btn-3d flex-1 py-3 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] disabled:opacity-60 text-white text-xs sm:text-sm font-bold"
                >
                  {publishing ? 'Publicando en GitHub...' : 'Publicar Ahora para Todos'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-white border border-[#D6C5EC] text-[#241B30] hover:bg-[#EFE8F8] text-xs font-bold"
                >
                  <Download className="w-4 h-4 text-[#8A65B3]" />
                  Descargar JSON
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
