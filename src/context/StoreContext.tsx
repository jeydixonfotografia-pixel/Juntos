import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_CUSTOMER,
  INITIAL_ANALYTICS,
  INITIAL_OCCASIONS,
  INITIAL_ORDERS,
} from '../data/adminSeeds';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { supabase } from '../lib/supabase';
import type {
  CategoryConfig,
  CustomerUser,
  OccasionConfig,
  Order,
  OrderStatus,
  Product,
  StoreAnalytics,
} from '../types/store';

interface StoreContextValue {
  products: Product[];
  activeProducts: Product[];
  orders: Order[];
  analytics: StoreAnalytics;
  categories: CategoryConfig[];
  occasions: OccasionConfig[];
  isSupabaseReady: boolean;
  syncError: string | null;
  // Customer Auth
  currentCustomer: CustomerUser | null;
  registerCustomer: (data: Omit<CustomerUser, 'id'>) => { ok: boolean; error?: string };
  loginCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  loginDemoCustomer: () => void;
  logoutCustomer: () => void;
  updateCustomerProfile: (data: { name: string; phone: string }) => void;
  changeCustomerPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  // Product CRUD
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  duplicateProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  deleteProduct: (id: string) => void;
  // Order management
  createOrder: (order: Omit<Order, 'id' | 'orderCode' | 'createdAt' | 'status'>) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  // Categories & Occasions
  addCategory: (cat: Omit<CategoryConfig, 'isActive'>) => { ok: boolean; error?: string };
  toggleCategoryActive: (slug: string) => void;
  deleteCategory: (slug: string) => void;
  addOccasion: (occ: Omit<OccasionConfig, 'isActive'>) => { ok: boolean; error?: string };
  toggleOccasionActive: (slug: string) => void;
  deleteOccasion: (slug: string) => void;
  // Real-time Analytics Tracking
  trackVisit: () => void;
  trackProductClick: (productId: string) => void;
  trackAddToCart: (productId: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const KEYS = {
  PRODUCTS: 'juntos_store_products_v2',
  ORDERS: 'juntos_store_orders_v4',
  ANALYTICS: 'juntos_store_analytics_v2',
  CATEGORIES: 'juntos_store_categories_v2',
  OCCASIONS: 'juntos_store_occasions_v2',
  SESSION_VISITED: 'juntos_session_visited_v1',
  CUSTOMERS: 'juntos_customers_v3',
  CURRENT_CUSTOMER: 'juntos_current_customer_v3',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mapDbProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    subtitle: String(row.subtitle ?? ''),
    category: String(row.category),
    occasions: Array.isArray(row.occasions) ? (row.occasions as string[]) : [],
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    badge: row.badge != null ? String(row.badge) : undefined,
    rating: Number(row.rating ?? 5),
    reviewCount: Number(row.review_count ?? 0),
    stock: Number(row.stock ?? 0),
    isBestseller: Boolean(row.is_bestseller),
    isCustomizable: Boolean(row.is_customizable),
    isActive: row.is_active !== false,
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    description: String(row.description ?? ''),
    includes: Array.isArray(row.includes) ? (row.includes as string[]) : [],
  };
}

function toDbProduct(p: Product) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    occasions: p.occasions,
    price: p.price,
    original_price: p.originalPrice ?? null,
    badge: p.badge ?? null,
    rating: p.rating,
    review_count: p.reviewCount,
    stock: p.stock,
    is_bestseller: !!p.isBestseller,
    is_customizable: !!p.isCustomizable,
    is_active: p.isActive !== false,
    images: p.images,
    description: p.description,
    includes: p.includes,
  };
}

function mapDbOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    createdAt: String(row.created_at),
    customerEmail: row.customer_email != null ? String(row.customer_email) : undefined,
    senderName: String(row.sender_name),
    senderPhone: String(row.sender_phone),
    recipientPhone: String(row.recipient_phone),
    district: String(row.district),
    address: String(row.address),
    deliveryFee: Number(row.delivery_fee ?? 0),
    subtotal: Number(row.subtotal ?? 0),
    total: Number(row.total ?? 0),
    paymentMethod: String(row.payment_method),
    status: (row.status as OrderStatus) || 'Pendiente',
    items: Array.isArray(row.items) ? (row.items as Order['items']) : [],
  };
}

function mapDbCategory(row: Record<string, unknown>): CategoryConfig {
  return {
    slug: String(row.slug),
    label: String(row.label),
    shortLabel: String(row.short_label),
    image: String(row.image),
    isActive: row.is_active !== false,
  };
}

function mapDbOccasion(row: Record<string, unknown>): OccasionConfig {
  return {
    slug: String(row.slug),
    label: String(row.label),
    description: String(row.description ?? ''),
    isActive: row.is_active !== false,
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(
      KEYS.PRODUCTS,
      PRODUCTS.map((p) => ({ ...p, isActive: p.isActive ?? true }))
    )
  );
  const [orders, setOrders] = useState<Order[]>(() => readStorage(KEYS.ORDERS, INITIAL_ORDERS));
  const [analytics, setAnalytics] = useState<StoreAnalytics>(() =>
    readStorage(KEYS.ANALYTICS, INITIAL_ANALYTICS)
  );
  const [categories, setCategories] = useState<CategoryConfig[]>(() =>
    readStorage(
      KEYS.CATEGORIES,
      CATEGORIES.map((c) => ({ ...c, isActive: true }))
    )
  );
  const [occasions, setOccasions] = useState<OccasionConfig[]>(() =>
    readStorage(KEYS.OCCASIONS, INITIAL_OCCASIONS)
  );
  const [customers, setCustomers] = useState<CustomerUser[]>(() =>
    readStorage(KEYS.CUSTOMERS, [DEMO_CUSTOMER])
  );
  const [currentCustomer, setCurrentCustomer] = useState<CustomerUser | null>(() =>
    readStorage<CustomerUser | null>(KEYS.CURRENT_CUSTOMER, null)
  );
  const [isSupabaseReady, setIsSupabaseReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const reportDbError = (err: { message?: string } | null) => {
    if (err?.message) {
      setSyncError(err.message);
    } else {
      setSyncError(null);
    }
  };

  // Sync initial data from Supabase + subscribe to Realtime changes
  useEffect(() => {
    let active = true;

    async function loadFromSupabase() {
      try {
        const [pRes, cRes, oRes, ordRes, custRes, anaRes] = await Promise.all([
          supabase.from('juntos_products').select('*').order('created_at', { ascending: false }),
          supabase.from('juntos_categories').select('*'),
          supabase.from('juntos_occasions').select('*'),
          supabase.from('juntos_orders').select('*').order('created_at', { ascending: false }),
          supabase.from('juntos_customers').select('*'),
          supabase.from('juntos_analytics').select('*').eq('id', 'global').maybeSingle(),
        ]);

        if (!active) return;

        if (!pRes.error && pRes.data) {
          setProducts(pRes.data.map(mapDbProduct));
        }
        if (!cRes.error && cRes.data) {
          setCategories(cRes.data.map(mapDbCategory));
        }
        if (!oRes.error && oRes.data) {
          setOccasions(oRes.data.map(mapDbOccasion));
        }
        if (!ordRes.error && ordRes.data) {
          setOrders(ordRes.data.map(mapDbOrder));
        }
        if (!custRes.error && custRes.data && custRes.data.length > 0) {
          const dbCustomers = custRes.data as CustomerUser[];
          setCustomers(dbCustomers);
          setCurrentCustomer((prev) => {
            if (!prev) return null;
            return dbCustomers.find((c) => c.id === prev.id) || prev;
          });
        }
        if (!anaRes.error && anaRes.data?.data) {
          setAnalytics(anaRes.data.data as StoreAnalytics);
        }

        if (!pRes.error) {
          setIsSupabaseReady(true);
          setSyncError(null);
        } else {
          setSyncError(pRes.error.message);
        }
      } catch {
        // Keep local cache fallback when offline
      }
    }

    void loadFromSupabase();

    const channel = supabase
      .channel('juntos-realtime-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'juntos_products' },
        () => {
          void supabase
            .from('juntos_products')
            .select('*')
            .order('created_at', { ascending: false })
            .then(({ data }) => {
              if (data && active) setProducts(data.map(mapDbProduct));
            });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'juntos_orders' },
        () => {
          void supabase
            .from('juntos_orders')
            .select('*')
            .order('created_at', { ascending: false })
            .then(({ data }) => {
              if (data && active) setOrders(data.map(mapDbOrder));
            });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'juntos_categories' },
        () => {
          void supabase
            .from('juntos_categories')
            .select('*')
            .then(({ data }) => {
              if (data && active) setCategories(data.map(mapDbCategory));
            });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'juntos_occasions' },
        () => {
          void supabase
            .from('juntos_occasions')
            .select('*')
            .then(({ data }) => {
              if (data && active) setOccasions(data.map(mapDbOccasion));
            });
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  // LocalStorage cache sync
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Ignore storage quota
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ANALYTICS, JSON.stringify(analytics));
    } catch {
      // Ignore
    }
  }, [analytics]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {
      // Ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.OCCASIONS, JSON.stringify(occasions));
    } catch {
      // Ignore
    }
  }, [occasions]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
    } catch {
      // Ignore
    }
  }, [customers]);

  useEffect(() => {
    try {
      if (currentCustomer) {
        localStorage.setItem(KEYS.CURRENT_CUSTOMER, JSON.stringify(currentCustomer));
      } else {
        localStorage.removeItem(KEYS.CURRENT_CUSTOMER);
      }
    } catch {
      // Ignore
    }
  }, [currentCustomer]);

  const activeProducts = products.filter((p) => p.isActive !== false);

  // Customer Auth
  const registerCustomer = (data: Omit<CustomerUser, 'id'>) => {
    const emailNorm = data.email.trim().toLowerCase();
    if (customers.some((c) => c.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'Ya existe una cuenta registrada con ese correo.' };
    }
    const created: CustomerUser = {
      id: `cust-${Date.now()}`,
      name: data.name.trim(),
      email: emailNorm,
      phone: data.phone.trim(),
      password: data.password,
    };
    setCustomers((prev) => [...prev, created]);
    setCurrentCustomer(created);
    void supabase
      .from('juntos_customers')
      .insert([created])
      .then(({ error }) => reportDbError(error));
    return { ok: true };
  };

  const loginCustomer = (email: string, password: string) => {
    const emailNorm = email.trim().toLowerCase();
    const found = customers.find(
      (c) => c.email.toLowerCase() === emailNorm && c.password === password
    );
    if (!found) {
      return { ok: false, error: 'Correo o contraseña incorrectos.' };
    }
    setCurrentCustomer(found);
    return { ok: true };
  };

  const loginDemoCustomer = () => {
    const existingDemo = customers.find(
      (c) => c.email.toLowerCase() === DEMO_CUSTOMER.email.toLowerCase()
    );
    setCurrentCustomer(existingDemo || DEMO_CUSTOMER);
  };

  const logoutCustomer = () => {
    setCurrentCustomer(null);
  };

  const updateCustomerProfile = (data: { name: string; phone: string }) => {
    if (!currentCustomer) return;
    const updated: CustomerUser = {
      ...currentCustomer,
      name: data.name.trim(),
      phone: data.phone.trim(),
    };
    setCurrentCustomer(updated);
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    void supabase
      .from('juntos_customers')
      .update({ name: updated.name, phone: updated.phone })
      .eq('id', updated.id)
      .then(({ error }) => reportDbError(error));
  };

  const changeCustomerPassword = (currentPassword: string, newPassword: string) => {
    if (!currentCustomer) return { ok: false, error: 'No hay sesión activa.' };
    if (currentCustomer.password !== currentPassword) {
      return { ok: false, error: 'La contraseña actual no es correcta.' };
    }
    if (newPassword.length < 4) {
      return { ok: false, error: 'La nueva contraseña debe tener al menos 4 caracteres.' };
    }
    const updated: CustomerUser = { ...currentCustomer, password: newPassword };
    setCurrentCustomer(updated);
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    void supabase
      .from('juntos_customers')
      .update({ password: newPassword })
      .eq('id', updated.id)
      .then(({ error }) => reportDbError(error));
    return { ok: true };
  };

  // Product CRUD (side effects strictly outside state updaters)
  const addProduct = (payload: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => {
    const newProduct: Product = {
      ...payload,
      id: `jnt-${Date.now().toString().slice(-6)}`,
      rating: 5.0,
      reviewCount: 0,
      isActive: payload.isActive ?? true,
    };
    setProducts((prev) => [newProduct, ...prev]);
    void supabase
      .from('juntos_products')
      .insert([toDbProduct(newProduct)])
      .then(({ error }) => reportDbError(error));
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return;
    const merged: Product = { ...existing, ...updates };
    setProducts((prev) => prev.map((p) => (p.id === id ? merged : p)));
    void supabase
      .from('juntos_products')
      .update(toDbProduct(merged))
      .eq('id', id)
      .then(({ error }) => reportDbError(error));
  };

  const duplicateProduct = (id: string) => {
    const found = products.find((p) => p.id === id);
    if (!found) return;
    const copy: Product = {
      ...found,
      id: `jnt-${Date.now().toString().slice(-6)}`,
      slug: `${found.slug}-copia-${Date.now().toString().slice(-4)}`,
      name: `${found.name} (Copia)`,
      reviewCount: 0,
    };
    setProducts((prev) => [copy, ...prev]);
    void supabase
      .from('juntos_products')
      .insert([toDbProduct(copy)])
      .then(({ error }) => reportDbError(error));
  };

  const toggleProductActive = (id: string) => {
    const found = products.find((p) => p.id === id);
    if (!found) return;
    const nextActive = found.isActive === false;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: nextActive } : p)));
    void supabase
      .from('juntos_products')
      .update({ is_active: nextActive })
      .eq('id', id)
      .then(({ error }) => reportDbError(error));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void supabase
      .from('juntos_products')
      .delete()
      .eq('id', id)
      .then(({ error }) => reportDbError(error));
  };

  // Order management (collision-free code + stock decrement)
  const createOrder = (payload: Omit<Order, 'id' | 'orderCode' | 'createdAt' | 'status'>) => {
    let orderCode = `JNT-${Math.floor(10000 + Math.random() * 89999)}`;
    while (orders.some((o) => o.orderCode === orderCode)) {
      orderCode = `JNT-${Math.floor(10000 + Math.random() * 89999)}`;
    }

    const newOrder: Order = {
      ...payload,
      id: `ord-${Date.now()}`,
      orderCode,
      createdAt: new Date().toISOString(),
      status: 'Pendiente',
    };
    setOrders((prev) => [newOrder, ...prev]);

    void supabase
      .from('juntos_orders')
      .insert([
        {
          id: newOrder.id,
          order_code: newOrder.orderCode,
          created_at: newOrder.createdAt,
          customer_email: newOrder.customerEmail ?? null,
          sender_name: newOrder.senderName,
          sender_phone: newOrder.senderPhone,
          recipient_phone: newOrder.recipientPhone,
          district: newOrder.district,
          address: newOrder.address,
          delivery_fee: newOrder.deliveryFee,
          subtotal: newOrder.subtotal,
          total: newOrder.total,
          payment_method: newOrder.paymentMethod,
          status: newOrder.status,
          items: newOrder.items,
        },
      ])
      .then(({ error }) => reportDbError(error));

    // Decrement purchased product stock in state + Supabase
    const qtyByProduct = new Map<string, number>();
    for (const item of payload.items) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
    }
    if (qtyByProduct.size > 0) {
      const nextProducts = products.map((p) => {
        const bought = qtyByProduct.get(p.id);
        if (!bought) return p;
        return { ...p, stock: Math.max(0, p.stock - bought) };
      });
      setProducts(nextProducts);
      for (const [prodId] of qtyByProduct) {
        const updatedProd = nextProducts.find((p) => p.id === prodId);
        if (updatedProd) {
          void supabase
            .from('juntos_products')
            .update({ stock: updatedProd.stock })
            .eq('id', prodId);
        }
      }
    }

    // Update weekly analytics cleanly outside state updater
    const updatedWeeks = [...analytics.weeklyComparison];
    const lastIdx = updatedWeeks.length - 1;
    updatedWeeks[lastIdx] = {
      ...updatedWeeks[lastIdx],
      currentMonth: updatedWeeks[lastIdx].currentMonth + payload.total,
      ordersCurrent: updatedWeeks[lastIdx].ordersCurrent + 1,
    };
    const nextAnalytics: StoreAnalytics = { ...analytics, weeklyComparison: updatedWeeks };
    setAnalytics(nextAnalytics);
    void supabase.from('juntos_analytics').upsert([{ id: 'global', data: nextAnalytics }]);

    return orderCode;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    void supabase
      .from('juntos_orders')
      .update({ status })
      .eq('id', orderId)
      .then(({ error }) => reportDbError(error));
  };

  // Categories & Occasions
  const addCategory = (cat: Omit<CategoryConfig, 'isActive'>) => {
    if (!cat.slug) return { ok: false, error: 'Nombre de categoría inválido.' };
    if (categories.some((c) => c.slug === cat.slug)) {
      return { ok: false, error: 'Ya existe una categoría con ese nombre.' };
    }
    const newCat: CategoryConfig = { ...cat, isActive: true };
    setCategories((prev) => [...prev, newCat]);
    void supabase
      .from('juntos_categories')
      .insert([
        {
          slug: newCat.slug,
          label: newCat.label,
          short_label: newCat.shortLabel,
          image: newCat.image,
          is_active: true,
        },
      ])
      .then(({ error }) => reportDbError(error));
    return { ok: true };
  };

  const toggleCategoryActive = (slug: string) => {
    const found = categories.find((c) => c.slug === slug);
    if (!found) return;
    const nextActive = !found.isActive;
    setCategories((prev) =>
      prev.map((c) => (c.slug === slug ? { ...c, isActive: nextActive } : c))
    );
    void supabase
      .from('juntos_categories')
      .update({ is_active: nextActive })
      .eq('slug', slug)
      .then(({ error }) => reportDbError(error));
  };

  const deleteCategory = (slug: string) => {
    setCategories((prev) => prev.filter((c) => c.slug !== slug));
    void supabase
      .from('juntos_categories')
      .delete()
      .eq('slug', slug)
      .then(({ error }) => reportDbError(error));
  };

  const addOccasion = (occ: Omit<OccasionConfig, 'isActive'>) => {
    if (!occ.slug) return { ok: false, error: 'Nombre de ocasión inválido.' };
    if (occasions.some((o) => o.slug === occ.slug)) {
      return { ok: false, error: 'Ya existe una ocasión con ese nombre.' };
    }
    const newOcc: OccasionConfig = { ...occ, isActive: true };
    setOccasions((prev) => [...prev, newOcc]);
    void supabase
      .from('juntos_occasions')
      .insert([
        {
          slug: newOcc.slug,
          label: newOcc.label,
          description: newOcc.description,
          is_active: true,
        },
      ])
      .then(({ error }) => reportDbError(error));
    return { ok: true };
  };

  const toggleOccasionActive = (slug: string) => {
    const found = occasions.find((o) => o.slug === slug);
    if (!found) return;
    const nextActive = !found.isActive;
    setOccasions((prev) =>
      prev.map((o) => (o.slug === slug ? { ...o, isActive: nextActive } : o))
    );
    void supabase
      .from('juntos_occasions')
      .update({ is_active: nextActive })
      .eq('slug', slug)
      .then(({ error }) => reportDbError(error));
  };

  const deleteOccasion = (slug: string) => {
    setOccasions((prev) => prev.filter((o) => o.slug !== slug));
    void supabase
      .from('juntos_occasions')
      .delete()
      .eq('slug', slug)
      .then(({ error }) => reportDbError(error));
  };

  // Analytics (clean side effects outside setState updaters)
  const trackVisit = () => {
    try {
      if (sessionStorage.getItem(KEYS.SESSION_VISITED)) return;
      sessionStorage.setItem(KEYS.SESSION_VISITED, '1');
      const next: StoreAnalytics = {
        ...analytics,
        currentMonthVisits: analytics.currentMonthVisits + 1,
      };
      setAnalytics(next);
      void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
    } catch {
      // Ignore
    }
  };

  const trackProductClick = (productId: string) => {
    const curr = analytics.productStats[productId] || { clicks: 0, addToCarts: 0 };
    const next: StoreAnalytics = {
      ...analytics,
      productStats: {
        ...analytics.productStats,
        [productId]: { ...curr, clicks: curr.clicks + 1 },
      },
    };
    setAnalytics(next);
    void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
  };

  const trackAddToCart = (productId: string) => {
    const curr = analytics.productStats[productId] || { clicks: 0, addToCarts: 0 };
    const next: StoreAnalytics = {
      ...analytics,
      productStats: {
        ...analytics.productStats,
        [productId]: { ...curr, addToCarts: curr.addToCarts + 1 },
      },
    };
    setAnalytics(next);
    void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        activeProducts,
        orders,
        analytics,
        categories,
        occasions,
        isSupabaseReady,
        syncError,
        currentCustomer,
        registerCustomer,
        loginCustomer,
        loginDemoCustomer,
        logoutCustomer,
        updateCustomerProfile,
        changeCustomerPassword,
        addProduct,
        updateProduct,
        duplicateProduct,
        toggleProductActive,
        deleteProduct,
        createOrder,
        updateOrderStatus,
        addCategory,
        toggleCategoryActive,
        deleteCategory,
        addOccasion,
        toggleOccasionActive,
        deleteOccasion,
        trackVisit,
        trackProductClick,
        trackAddToCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
