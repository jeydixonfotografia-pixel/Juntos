import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEMO_CUSTOMER } from '../data/adminSeeds';
import { LIMA_DISTRICTS } from '../data/products';
import type { Order, OrderStatus } from '../types/store';
import { buildWhatsAppUrl, formatPEN } from '../utils/format';

type AccountTab = 'resumen' | 'pedidos' | 'perfil' | 'direcciones' | 'seguridad';
type OrderFilter = 'todos' | 'en-curso' | 'entregados';

interface SavedAddress {
  id: string;
  label: string;
  district: string;
  address: string;
}

const STEPS: { status: OrderStatus; label: string; icon: React.ElementType }[] = [
  { status: 'Pendiente', label: 'Recibido', icon: Clock },
  { status: 'En preparación', label: 'En preparación', icon: Package },
  { status: 'En camino', label: 'En camino', icon: Truck },
  { status: 'Entregado', label: 'Entregado', icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatus): number {
  const idx = STEPS.findIndex((s) => s.status === status);
  return idx === -1 ? 0 : idx;
}

export const CustomerAccountPage: React.FC = () => {
  const {
    currentCustomer,
    orders,
    registerCustomer,
    loginCustomer,
    loginDemoCustomer,
    logoutCustomer,
    updateCustomerProfile,
    changeCustomerPassword,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = (searchParams.get('tab') as AccountTab) || 'resumen';
  const [activeTab, setActiveTab] = useState<AccountTab>(tabParam);

  useEffect(() => {
    if (tabParam && ['resumen', 'pedidos', 'perfil', 'direcciones', 'seguridad'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Auth states
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Orders filter
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('todos');
  const [orderLookup, setOrderLookup] = useState('');

  // Profile form states
  const [profileName, setProfileName] = useState(currentCustomer?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentCustomer?.phone || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (currentCustomer) {
      setProfileName(currentCustomer.name);
      setProfilePhone(currentCustomer.phone);
    }
  }, [currentCustomer]);

  // Password form states
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Saved addresses persisted per customer in localStorage
  const defaultDemoAddresses: SavedAddress[] = [
    {
      id: 'addr-1',
      label: 'Casa de Valentina',
      district: 'Miraflores',
      address: 'Av. José Larco 740, Dpto 502',
    },
    {
      id: 'addr-2',
      label: 'Oficina San Isidro',
      district: 'San Isidro',
      address: 'Calle Los Libertadores 285, Oficina 3B',
    },
  ];

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrDistrict, setNewAddrDistrict] = useState(LIMA_DISTRICTS[0].name);
  const [newAddrLine, setNewAddrLine] = useState('');

  useEffect(() => {
    if (!currentCustomer) {
      setAddresses([]);
      return;
    }
    const key = `juntos_addresses_${currentCustomer.email.toLowerCase()}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setAddresses(JSON.parse(saved) as SavedAddress[]);
      } else {
        const initial =
          currentCustomer.email.toLowerCase() === DEMO_CUSTOMER.email.toLowerCase()
            ? defaultDemoAddresses
            : [];
        setAddresses(initial);
      }
    } catch {
      setAddresses([]);
    }
  }, [currentCustomer?.email]);

  const persistAddresses = (next: SavedAddress[]) => {
    setAddresses(next);
    if (!currentCustomer) return;
    try {
      localStorage.setItem(
        `juntos_addresses_${currentCustomer.email.toLowerCase()}`,
        JSON.stringify(next)
      );
    } catch {
      // Ignore
    }
  };

  // All customer orders (unfiltered, used for Resumen & counters)
  const allCustomerOrders = useMemo(() => {
    if (!currentCustomer) return [];
    const emailLower = currentCustomer.email.toLowerCase();
    return orders.filter(
      (o) =>
        o.customerEmail?.toLowerCase() === emailLower ||
        o.senderPhone.replace(/\s+/g, '') === currentCustomer.phone.replace(/\s+/g, '')
    );
  }, [currentCustomer, orders]);

  // Filtered orders (only for Mis Pedidos tab)
  const customerOrders = useMemo(() => {
    if (!currentCustomer) return [];
    const emailLower = currentCustomer.email.toLowerCase();
    const lookup = orderLookup.trim().toLowerCase();

    return orders.filter((o) => {
      const belongs =
        o.customerEmail?.toLowerCase() === emailLower ||
        o.senderPhone.replace(/\s+/g, '') === currentCustomer.phone.replace(/\s+/g, '');
      const matchesLookup = lookup && o.orderCode.toLowerCase().includes(lookup);
      if (lookup) {
        if (!matchesLookup) return false;
      } else if (!belongs) {
        return false;
      }
      if (orderFilter === 'en-curso') return o.status !== 'Entregado';
      if (orderFilter === 'entregados') return o.status === 'Entregado';
      return true;
    });
  }, [currentCustomer, orders, orderLookup, orderFilter]);

  const allCustomerOrdersCount = allCustomerOrders.length;
  const activeOrdersCount = allCustomerOrders.filter((o) => o.status !== 'Entregado').length;

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = loginCustomer(email, password);
      if (!res.ok) setError(res.error || 'No se pudo iniciar sesión.');
    } else {
      if (!name.trim() || !phone.trim() || password.length < 4) {
        setError('Completa tu nombre, celular y una contraseña de al menos 4 caracteres.');
        return;
      }
      const res = registerCustomer({ name, email, phone, password });
      if (!res.ok) setError(res.error || 'No se pudo crear la cuenta.');
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({ name: profileName, phone: profilePhone });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass !== confirmPass) {
      setPassMsg({ type: 'err', text: 'Las contraseñas nuevas no coinciden.' });
      return;
    }
    const res = changeCustomerPassword(currPass, newPass);
    if (!res.ok) {
      setPassMsg({ type: 'err', text: res.error || 'No se pudo actualizar la contraseña.' });
    } else {
      setPassMsg({ type: 'ok', text: 'Contraseña actualizada correctamente.' });
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLabel.trim() || !newAddrLine.trim()) return;
    persistAddresses([
      ...addresses,
      {
        id: `addr-${Date.now()}`,
        label: newAddrLabel.trim(),
        district: newAddrDistrict,
        address: newAddrLine.trim(),
      },
    ]);
    setNewAddrLabel('');
    setNewAddrLine('');
  };

  // LOGGED OUT VIEW
  if (!currentCustomer) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EFE8F8] text-[#8A65B3] text-xs font-bold uppercase tracking-widest">
              <Heart className="w-3.5 h-3.5" />
              Portal de Clientes
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241B30] leading-tight">
              Sigue cada paso de tu <span className="italic text-[#8A65B3]">sorpresa</span>
            </h1>
            <p className="text-sm sm:text-base text-[#5E546B] leading-relaxed">
              Inicia sesión o crea tu cuenta para gestionar tus pedidos, guardar direcciones de
              entrega y actualizar tus datos en un solo lugar.
            </p>

            <div className="bg-gradient-to-br from-[#EFE8F8] to-[#E6DCF4] border border-[#D6C5EC] rounded-3xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B4791]">
                <Sparkles className="w-4 h-4" />
                Usuario Demo Disponible
              </div>
              <p className="text-xs text-[#241B30] leading-relaxed">
                Prueba la experiencia completa con nuestra cuenta demo (incluye 3 pedidos en
                distintos estados):
              </p>
              <div className="bg-white/90 rounded-xl p-3 text-xs text-[#241B30] space-y-0.5 border border-[#D6C5EC]">
                <p>
                  <strong>Correo:</strong> {DEMO_CUSTOMER.email}
                </p>
                <p>
                  <strong>Contraseña:</strong> {DEMO_CUSTOMER.password}
                </p>
              </div>
              <button
                type="button"
                onClick={loginDemoCustomer}
                className="btn-3d w-full py-3 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                Ingresar con Usuario Demo (userdemo)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(36,27,48,0.08)] space-y-6">
              <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#EEEBF5]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    mode === 'login'
                      ? 'bg-white text-[#8A65B3] shadow-xs'
                      : 'text-[#5E546B] hover:text-[#241B30]'
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    mode === 'register'
                      ? 'bg-white text-[#8A65B3] shadow-xs'
                      : 'text-[#5E546B] hover:text-[#241B30]'
                  }`}
                >
                  Crear mi Cuenta
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Andrea López"
                        className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                        Celular / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="987 654 321"
                        className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Correo electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Contraseña *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-[#6B4791] bg-[#EFE8F8] border border-[#D6C5EC] px-3.5 py-2.5 rounded-xl">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-3d w-full py-3.5 px-4 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
                >
                  {mode === 'login' ? 'Ingresar a Mi Cuenta' : 'Registrarme y Ver Mis Pedidos'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED IN: ORGANIZED 2-COLUMN CUSTOMER PORTAL
  const sidebarItems: { id: AccountTab; label: string; icon: React.ElementType; badge?: number }[] =
    [
      { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
      { id: 'pedidos', label: 'Mis Pedidos', icon: Package, badge: allCustomerOrdersCount },
      { id: 'perfil', label: 'Mi Perfil', icon: User },
      { id: 'direcciones', label: 'Mis Direcciones', icon: MapPin, badge: addresses.length },
      { id: 'seguridad', label: 'Seguridad y Contraseña', icon: KeyRound },
    ];

  const renderOrderCard = (order: Order) => {
    const currentStepIdx = getStepIndex(order.status);
    return (
      <article
        key={order.id}
        className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs space-y-5"
      >
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8E2F3]">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-[#EFE8F8] text-[#6B4791] text-xs font-extrabold">
              #{order.orderCode}
            </span>
            <span className="text-xs text-[#5E546B]">
              Pago: <strong>{order.paymentMethod}</strong>
            </span>
          </div>
          <span className="text-base font-extrabold text-[#6B4791]">{formatPEN(order.total)}</span>
        </div>

        {/* 4-Step Progress Tracker */}
        <div className="bg-[#F7F6FA] rounded-xl border border-[#E8E2F3] p-4">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const reached = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div key={step.status} className="flex flex-col items-center text-center gap-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                      reached
                        ? 'bg-[#8A65B3] border-[#8A65B3] text-white shadow-sm'
                        : 'bg-white border-[#D6C5EC] text-[#5E546B]'
                    } ${isCurrent ? 'ring-4 ring-[#EFE8F8]' : ''}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-[11px] font-bold leading-tight ${
                      reached ? 'text-[#6B4791]' : 'text-[#5E546B]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Product & Address */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-7 space-y-2">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex gap-3 p-3 rounded-xl bg-[#F7F6FA] border border-[#E8E2F3]"
              >
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="w-14 h-16 rounded-lg object-cover bg-white shrink-0"
                />
                <div className="text-xs space-y-1 min-w-0">
                  <p className="font-bold text-[#241B30] truncate">
                    {item.quantity}x {item.productName}
                  </p>
                  <p className="text-[#5E546B]">
                    <strong>Para:</strong> {item.recipientName}
                  </p>
                  {item.dedicationMessage && (
                    <p className="italic text-[#6B4791] line-clamp-2">
                      “{item.dedicationMessage}”
                    </p>
                  )}
                  <p className="flex items-center gap-1.5 text-[#5E546B]">
                    <Calendar className="w-3.5 h-3.5 text-[#8A65B3]" />
                    <span>
                      {item.deliveryDate} • {item.deliverySlot}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="md:col-span-5 bg-[#EEEBF5]/70 rounded-xl p-3.5 flex flex-col justify-between gap-3 text-xs">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#5E546B] text-[10px]">
                Dirección de entrega
              </p>
              <p className="flex items-start gap-1.5 text-[#241B30] font-semibold">
                <MapPin className="w-4 h-4 text-[#8A65B3] shrink-0 mt-0.5" />
                <span>
                  {order.district} — {order.address}
                </span>
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                `Hola Juntos 💌, soy ${currentCustomer.name} y consulto por mi pedido #${order.orderCode} (estado: ${order.status}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-[#D6C5EC] text-[#241B30] hover:text-[#6B4791] font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#8A65B3]" />
              Ayuda por WhatsApp
            </a>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT SIDEBAR: Account Menu (Liquid Glass) */}
        <aside className="liquid-glass lg:col-span-3 rounded-3xl p-5 space-y-5 lg:sticky lg:top-28">
          <div className="flex items-center gap-3 pb-4 border-b border-[#E8E2F3]">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8A65B3] to-[#D6C5EC] text-white flex items-center justify-center font-editorial text-2xl font-bold shrink-0">
              {currentCustomer.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#241B30] truncate">{currentCustomer.name}</p>
              <p className="text-xs text-[#5E546B] truncate">{currentCustomer.email}</p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#EFE8F8] text-[#6B4791] font-bold'
                      : 'text-[#5E546B] hover:bg-[#F7F6FA] hover:text-[#241B30]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isActive ? 'bg-[#8A65B3] text-white' : 'bg-[#EEEBF5] text-[#5E546B]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#E8E2F3] flex lg:flex-col gap-2">
            <Link
              to="/catalogo"
              className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F7F6FA] hover:bg-[#EFE8F8] text-[#6B4791] text-xs font-bold transition-colors"
            >
              Explorar Catálogo <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={logoutCustomer}
              className="flex-1 lg:w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar Sesión
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT PANEL */}
        <section className="lg:col-span-9 space-y-6">
          {/* TAB 1: RESUMEN */}
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#8A65B3]">
                    Bienvenido de nuevo
                  </span>
                  <h1 className="font-editorial text-3xl font-semibold text-[#241B30]">
                    Hola, {currentCustomer.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5E546B] mt-0.5">
                    Tienes <strong>{activeOrdersCount}</strong> pedido(s) activo(s) en curso.
                  </p>
                </div>
                <Link
                  to="/catalogo"
                  className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs sm:text-sm font-bold"
                >
                  Elegir Nuevo Regalo <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => switchTab('pedidos')}
                  className="text-left bg-white rounded-2xl border border-[#E2DBF0] p-5 hover:border-[#8A65B3] transition-colors shadow-xs"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E546B]">
                    Total Pedidos
                  </p>
                  <p className="text-3xl font-extrabold text-[#6B4791] mt-1">
                    {allCustomerOrdersCount}
                  </p>
                  <p className="text-xs text-[#8A65B3] font-semibold mt-2">Ver historial →</p>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('direcciones')}
                  className="text-left bg-white rounded-2xl border border-[#E2DBF0] p-5 hover:border-[#8A65B3] transition-colors shadow-xs"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E546B]">
                    Direcciones Guardadas
                  </p>
                  <p className="text-3xl font-extrabold text-[#241B30] mt-1">
                    {addresses.length}
                  </p>
                  <p className="text-xs text-[#8A65B3] font-semibold mt-2">Administrar →</p>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('seguridad')}
                  className="text-left bg-white rounded-2xl border border-[#E2DBF0] p-5 hover:border-[#8A65B3] transition-colors shadow-xs"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E546B]">
                    Seguridad
                  </p>
                  <p className="text-lg font-bold text-[#241B30] mt-2">Contraseña activa</p>
                  <p className="text-xs text-[#8A65B3] font-semibold mt-2">Cambiar clave →</p>
                </button>
              </div>

              {allCustomerOrders[0] && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-2xl font-semibold text-[#241B30]">
                      Tu Pedido Más Reciente
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchTab('pedidos')}
                      className="text-xs font-bold text-[#8A65B3] hover:underline"
                    >
                      Ver todos ({allCustomerOrdersCount})
                    </button>
                  </div>
                  {renderOrderCard(allCustomerOrders[0])}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MIS PEDIDOS */}
          {activeTab === 'pedidos' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-[#E2DBF0] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#241B30]">
                    Mis Pedidos
                  </h1>
                  <p className="text-xs text-[#5E546B]">
                    Seguimiento en tiempo real de tus regalos programados.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#5E546B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderLookup}
                      onChange={(e) => setOrderLookup(e.target.value)}
                      placeholder="Código (ej. JNT-4821)"
                      className="pl-8 pr-3 py-2 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-xs focus:outline-none focus:border-[#8A65B3] w-44"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'todos', label: 'Todos' },
                    { id: 'en-curso', label: 'En curso' },
                    { id: 'entregados', label: 'Entregados' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      orderFilter === f.id
                        ? 'bg-[#8A65B3] text-white'
                        : 'bg-white border border-[#E2DBF0] text-[#5E546B] hover:bg-[#EFE8F8]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {customerOrders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2DBF0] p-10 text-center space-y-3">
                  <Package className="w-10 h-10 text-[#8A65B3] mx-auto" />
                  <p className="font-semibold text-[#241B30]">No hay pedidos en esta vista</p>
                  <Link
                    to="/catalogo"
                    className="inline-block px-5 py-2.5 rounded-xl bg-[#8A65B3] text-white text-xs font-bold"
                  >
                    Ir al Catálogo
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">{customerOrders.map(renderOrderCard)}</div>
              )}
            </div>
          )}

          {/* TAB 3: MI PERFIL */}
          {activeTab === 'perfil' && (
            <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#241B30]">
                  Mi Perfil y Datos Personales
                </h1>
                <p className="text-xs sm:text-sm text-[#5E546B]">
                  Actualiza tu nombre y número de WhatsApp para agilizar tus próximos envíos.
                </p>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    disabled
                    value={currentCustomer.email}
                    className="w-full px-4 py-3 rounded-xl border border-[#E8E2F3] bg-[#EEEBF5] text-sm text-[#5E546B] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Celular / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                {profileSaved && (
                  <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                    ✓ Tus datos han sido actualizados correctamente.
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-3d px-6 py-3 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
                >
                  Guardar Cambios
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: MIS DIRECCIONES */}
          {activeTab === 'direcciones' && (
            <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#241B30]">
                  Direcciones Guardadas
                </h1>
                <p className="text-xs sm:text-sm text-[#5E546B]">
                  Guarda las direcciones frecuentes de tu pareja, casa u oficina en Lima.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 rounded-2xl bg-[#F7F6FA] border border-[#E2DBF0] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-sm text-[#241B30]">{addr.label}</p>
                      <p className="text-[#6B4791] font-semibold">{addr.district}</p>
                      <p className="text-[#5E546B]">{addr.address}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        persistAddresses(addresses.filter((a) => a.id !== addr.id))
                      }
                      className="p-1.5 rounded-lg text-[#5E546B] hover:text-rose-600 hover:bg-rose-50"
                      title="Eliminar dirección"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="pt-4 border-t border-[#E8E2F3] space-y-3 max-w-xl"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#241B30]">
                  Agregar nueva dirección
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newAddrLabel}
                    onChange={(e) => setNewAddrLabel(e.target.value)}
                    placeholder="Nombre (ej. Casa de mi novia)"
                    className="px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                  <select
                    value={newAddrDistrict}
                    onChange={(e) => setNewAddrDistrict(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  >
                    {LIMA_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newAddrLine}
                    onChange={(e) => setNewAddrLine(e.target.value)}
                    placeholder="Dirección exacta y referencia *"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: SEGURIDAD Y CONTRASEÑA */}
          {activeTab === 'seguridad' && (
            <div className="bg-white rounded-3xl border border-[#E2DBF0] p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#241B30]">
                  Seguridad y Contraseña
                </h1>
                <p className="text-xs sm:text-sm text-[#5E546B]">
                  Cambia tu contraseña cuando lo necesites para mantener tu cuenta protegida.
                </p>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Contraseña actual *
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={currPass}
                      onChange={(e) => setCurrPass(e.target.value)}
                      placeholder="Ingresa tu contraseña actual"
                      className="w-full px-4 py-3 pr-10 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E546B]"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Nueva contraseña *
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B30] mb-1">
                    Confirmar nueva contraseña *
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Repite la nueva contraseña"
                    className="w-full px-4 py-3 rounded-xl border border-[#D6C5EC] bg-[#F7F6FA] text-sm focus:outline-none focus:border-[#8A65B3]"
                  />
                </div>

                {passMsg && (
                  <p
                    className={`text-xs font-bold px-3.5 py-2.5 rounded-xl border ${
                      passMsg.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {passMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-3d px-6 py-3 rounded-xl bg-[#8A65B3] hover:bg-[#6B4791] text-white text-sm font-bold"
                >
                  Actualizar Contraseña
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
