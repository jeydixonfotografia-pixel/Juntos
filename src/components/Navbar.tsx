import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  KeyRound,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export const Navbar: React.FC = () => {
  const { totalItems, openCart, openSearch } = useCart();
  const { currentCustomer, logoutCustomer } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { label: 'INICIO', to: '/' },
    { label: 'CATÁLOGO', to: '/catalogo' },
    { label: 'BOXES ROMÁNTICOS', to: '/catalogo?categoria=boxes' },
    { label: 'DESAYUNOS', to: '/catalogo?categoria=desayunos' },
    { label: 'FLORES', to: '/catalogo?categoria=flores' },
    { label: 'PERSONALIZADOS', to: '/catalogo?categoria=personalizados' },
    { label: 'POR OCASIÓN', to: '/#ocasiones' },
    { label: 'NOSOTROS', to: '/nosotros' },
  ];

  const isNavItemActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    if (to.includes('#')) {
      return location.pathname === '/' && location.hash === '#ocasiones';
    }
    return location.pathname === to && !location.search;
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openSearch();
  };

  const logoSrc = `${import.meta.env.BASE_URL}images/logo-juntos.png`;

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Main Liquid Glass Header (single backdrop-filter layer so Chromium composes blur reliably) */}
      <div className="liquid-glass-purple relative z-30 text-white border-b border-white/15">
        {/* Top Row: Logo (Left) | Elongated Search Bar (Center) | Actions (Right) */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Menu + Custom Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-1 rounded-full text-white hover:bg-white/15 transition-colors"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            <Link
              to="/"
              className="flex items-center group focus:outline-none"
              onClick={() => setMobileMenuOpen(false)}
            >
              <img
                src={logoSrc}
                alt="Juntos — Detalles con amor"
                className="h-10 sm:h-13 w-auto object-contain drop-shadow-[0_2px_10px_rgba(36,27,48,0.28)] transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Center: Elongated Liquid Glass Search Bar (Desktop) */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden lg:flex flex-1 max-w-xl mx-4 items-center bg-white/88 backdrop-blur-md rounded-full overflow-hidden border border-white/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_8px_24px_-6px_rgba(36,27,48,0.18)] transition-all focus-within:bg-white"
          >
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              onClick={openSearch}
              readOnly
              placeholder="Busca boxes románticos, desayunos sorpresa, flores, placa Spotify..."
              className="flex-1 px-5 py-2.5 text-xs sm:text-sm text-[#241B30] placeholder-[#5E546B]/85 bg-transparent focus:outline-none cursor-pointer"
            />
            <button
              type="button"
              onClick={openSearch}
              className="px-5 py-2.5 bg-[#6B4791] hover:bg-[#523473] text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
              aria-label="Buscar regalos"
            >
              <Search className="w-4 h-4" />
              <span className="hidden xl:inline">Buscar</span>
            </button>
          </form>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              className="lg:hidden p-2 rounded-full text-white hover:bg-white/15 transition-colors"
              aria-label="Buscar regalos"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/contacto')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/95 hover:bg-white/15 transition-colors"
              title="Cobertura y entregas en Lima"
            >
              <Truck className="w-4 h-4" />
              <span className="hidden xl:inline">Envíos</span>
            </button>

            <a
              href={buildWhatsAppUrl(
                'Hola Juntos 💌, me gustaría recibir asesoría para elegir un detalle romántico.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/95 hover:bg-white/15 transition-colors"
              title="Asesoría por WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden xl:inline">WhatsApp</span>
            </a>

            {currentCustomer ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 transition-colors"
                  aria-expanded={userMenuOpen}
                >
                  <User className="w-4 h-4" />
                  <span className="hidden md:inline">{currentCustomer.name.split(' ')[0]}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#D6C5EC] shadow-[0_20px_50px_-10px_rgba(36,27,48,0.28)] text-[#241B30] py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#E8E2F3]">
                      <p className="text-xs font-bold text-[#241B30] truncate">
                        {currentCustomer.name}
                      </p>
                      <p className="text-[11px] text-[#5E546B] truncate">{currentCustomer.email}</p>
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/mi-cuenta?tab=pedidos');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#241B30] hover:bg-[#EFE8F8]/80 hover:text-[#6B4791] text-left"
                      >
                        <Package className="w-4 h-4 text-[#8A65B3]" />
                        Mis Pedidos
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/mi-cuenta?tab=perfil');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#241B30] hover:bg-[#EFE8F8]/80 hover:text-[#6B4791] text-left"
                      >
                        <User className="w-4 h-4 text-[#8A65B3]" />
                        Mi Perfil y Datos
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/mi-cuenta?tab=direcciones');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#241B30] hover:bg-[#EFE8F8]/80 hover:text-[#6B4791] text-left"
                      >
                        <MapPin className="w-4 h-4 text-[#8A65B3]" />
                        Mis Direcciones
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/mi-cuenta?tab=seguridad');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#241B30] hover:bg-[#EFE8F8]/80 hover:text-[#6B4791] text-left"
                      >
                        <KeyRound className="w-4 h-4 text-[#8A65B3]" />
                        Cambiar Contraseña
                      </button>
                    </div>

                    <div className="pt-1 border-t border-[#E8E2F3]">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logoutCustomer();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50/80 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/mi-cuenta"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 transition-colors"
                title="Mi Cuenta y Seguimiento de Pedidos"
              >
                <User className="w-4 h-4" />
                <span className="hidden md:inline">Mi Cuenta</span>
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-[#6B4791] hover:bg-white transition-all font-bold text-xs sm:text-sm shadow-[0_6px_16px_rgba(36,27,48,0.16)]"
              aria-label="Abrir carrito de compras"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Carrito</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#8A65B3] text-white text-[11px] font-bold">
                {totalItems}
              </span>
            </button>
          </div>
        </div>

        {/* Second Row: Centered Category Links (Desktop) */}
        <nav
          className="hidden lg:flex items-center justify-center gap-6 xl:gap-7 pb-2.5 pt-1.5 border-t border-white/20 max-w-7xl mx-auto px-4"
          aria-label="Navegación principal"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={() =>
                `text-[11px] xl:text-xs font-semibold tracking-[0.08em] transition-all py-0.5 relative ${
                  isNavItemActive(item.to)
                    ? 'text-white after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-white after:rounded-full'
                    : 'text-white/85 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Mobile Compact Search Strip */}
      <div className="lg:hidden relative z-20 bg-[#7E579B] px-3 pb-2.5 pt-1 border-b border-white/15">
        <button
          type="button"
          onClick={openSearch}
          className="w-full flex items-center gap-2.5 px-4 py-2 rounded-full bg-white text-[#5E546B] text-xs font-medium shadow-sm text-left"
        >
          <Search className="w-4 h-4 text-[#6B4791] shrink-0" />
          <span className="truncate">Busca boxes, desayunos, flores, personalizados...</span>
        </button>
      </div>

      {/* Sub-bar (solid lavender so it never interferes with header backdrop-filter) */}
      <div className="relative z-10 bg-[#EFE8F8] text-[#6B4791] text-[10px] sm:text-xs py-1.5 px-3 sm:px-4 text-center font-semibold border-b border-[#D6C5EC] flex items-center justify-center gap-1.5 sm:gap-2">
        <MapPin className="w-3.5 h-3.5 shrink-0" />
        <span>
          Envíos programados hoy mismo en Lima • Incluye tarjeta de dedicatoria personalizada gratis 💌
        </span>
      </div>

      {/* Mobile Navigation Drawer with Dark Blurred Backdrop Overlay (z-50) */}
      {mobileMenuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-md"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="lg:hidden mobile-menu-glass fixed inset-x-0 top-[104px] z-50 mx-3 rounded-2xl border border-white/20 px-4 py-4 space-y-1.5 shadow-2xl text-white">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isNavItemActive(item.to)
                    ? 'bg-white text-[#6B4791] shadow-sm'
                    : 'text-white/95 hover:bg-white/15'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-white/20 flex items-center gap-2">
              <Link
                to="/mi-cuenta"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl text-xs font-bold bg-white text-[#6B4791]"
              >
                Mi Cuenta
              </Link>
              <a
                href={buildWhatsAppUrl('Hola Juntos 💌, quiero consultar por un regalo personalizado.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-[#6B4791] border border-white/25 text-white"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
};
