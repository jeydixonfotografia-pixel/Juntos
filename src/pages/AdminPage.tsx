import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CalendarHeart,
  Database,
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

export const AdminPage: React.FC = () => {
  const { isSupabaseReady, syncError } = useStore();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'active';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          <div className="h-10 px-2 py-1 rounded-xl bg-gradient-to-br from-[#8A65B3] to-[#6B4791] flex items-center justify-center shadow-xs">
            <img
              src={`${import.meta.env.BASE_URL}images/logo-juntos.png`}
              alt="Juntos Logo"
              className="h-8 w-auto object-contain"
            />
          </div>
          <div>
            <span className="font-editorial text-xl font-semibold text-[#241B30] leading-none block">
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
        <div
          className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold ${
            isSupabaseReady
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-[#EEEBF5] text-[#5E546B]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>{isSupabaseReady ? 'Supabase Realtime Activo' : 'Conectando Supabase...'}</span>
        </div>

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
          {syncError && (
            <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold">
              Aviso de sincronización Supabase: {syncError}
            </div>
          )}
          {activeTab === 'analytics' && <AnalyticsModule />}
          {activeTab === 'products' && <ProductsModule />}
          {activeTab === 'orders' && <OrdersModule />}
          {activeTab === 'categories' && <CategoriesModule />}
        </main>
      </div>
    </div>
  );
};
