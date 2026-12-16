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
  addCategory: (cat: Omit<CategoryConfig, 'isActive'>) => void;
  toggleCategoryActive: (slug: string) => void;
  addOccasion: (occ: Omit<OccasionConfig, 'isActive'>) => void;
  toggleOccasionActive: (slug: string) => void;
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

/* Row mappers between Postgres snake_case and TypeScript camelCase */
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

        if (!pRes.error && pRes.data && pRes.data.length > 0) {
          setProducts(pRes.data.map(mapDbProduct));
        }
        if (!cRes.error && cRes.data && cRes.data.length > 0) {
          setCategories(cRes.data.map(mapDbCategory));
        }
        if (!oRes.error && oRes.data && oRes.data.length > 0) {
          setOccasions(oRes.data.map(mapDbOccasion));
        }
        if (!ordRes.error && ordRes.data) {
          setOrders(ordRes.data.map(mapDbOrder));
        }
        if (!custRes.error && custRes.data && custRes.data.length > 0) {
          setCustomers(custRes.data as CustomerUser[]);
        }
        if (!anaRes.error && anaRes.data?.data) {
          setAnalytics(anaRes.data.data as StoreAnalytics);
        }

        if (!pRes.error) {
          setIsSupabaseReady(true);
        }
      } catch {
        // Keep local fallback
      }
    }

    void loadFromSupabase();

    // Realtime subscription for instant multi-device updates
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
      // Ignore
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
    void supabase.from('juntos_customers').insert([created]);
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
    setOrders((prev) => {
      const hasDemoOrders = prev.some(
        (o) => o.customerEmail?.toLowerCase() === DEMO_CUSTOMER.email.toLowerCase()
      );
      if (hasDemoOrders) return prev;
      const demoSeeds = INITIAL_ORDERS.filter(
        (o) => o.customerEmail?.toLowerCase() === DEMO_CUSTOMER.email.toLowerCase()
      );
      return [...demoSeeds, ...prev];
    });
    setCurrentCustomer(DEMO_CUSTOMER);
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
      .eq('id', updated.id);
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
      .eq('id', updated.id);
    return { ok: true };
  };

  // Product CRUD (instant Supabase sync)
  const addProduct = (payload: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => {
    const newProduct: Product = {
      ...payload,
      id: `jnt-${Date.now().toString().slice(-5)}`,
      rating: 5.0,
      reviewCount: 0,
      isActive: payload.isActive ?? true,
    };
    setProducts((prev) => [newProduct, ...prev]);
    void supabase.from('juntos_products').insert([toDbProduct(newProduct)]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      const updated = next.find((p) => p.id === id);
      if (updated) {
        void supabase.from('juntos_products').update(toDbProduct(updated)).eq('id', id);
      }
      return next;
    });
  };

  const duplicateProduct = (id: string) => {
    const found = products.find((p) => p.id === id);
    if (!found) return;
    const copy: Product = {
      ...found,
      id: `jnt-${Date.now().toString().slice(-5)}`,
      slug: `${found.slug}-copia-${Date.now().toString().slice(-3)}`,
      name: `${found.name} (Copia)`,
      reviewCount: 0,
    };
    setProducts((prev) => [copy, ...prev]);
    void supabase.from('juntos_products').insert([toDbProduct(copy)]);
  };

  const toggleProductActive = (id: string) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, isActive: p.isActive === false } : p));
      const updated = next.find((p) => p.id === id);
      if (updated) {
        void supabase
          .from('juntos_products')
          .update({ is_active: updated.isActive !== false })
          .eq('id', id);
      }
      return next;
    });
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void supabase.from('juntos_products').delete().eq('id', id);
  };

  // Order management
  const createOrder = (payload: Omit<Order, 'id' | 'orderCode' | 'createdAt' | 'status'>) => {
    const orderCode = `JNT-${Math.floor(4900 + Math.random() * 5000)}`;
    const newOrder: Order = {
      ...payload,
      id: `ord-${Date.now()}`,
      orderCode,
      createdAt: new Date().toISOString(),
      status: 'Pendiente',
    };
    setOrders((prev) => [newOrder, ...prev]);

    void supabase.from('juntos_orders').insert([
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
    ]);

    setAnalytics((prev) => {
      const updatedWeeks = [...prev.weeklyComparison];
      const lastIdx = updatedWeeks.length - 1;
      updatedWeeks[lastIdx] = {
        ...updatedWeeks[lastIdx],
        currentMonth: updatedWeeks[lastIdx].currentMonth + payload.total,
        ordersCurrent: updatedWeeks[lastIdx].ordersCurrent + 1,
      };
      const nextAnalytics = { ...prev, weeklyComparison: updatedWeeks };
      void supabase.from('juntos_analytics').upsert([{ id: 'global', data: nextAnalytics }]);
      return nextAnalytics;
    });

    return orderCode;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    void supabase.from('juntos_orders').update({ status }).eq('id', orderId);
  };

  // Categories & Occasions
  const addCategory = (cat: Omit<CategoryConfig, 'isActive'>) => {
    const newCat: CategoryConfig = { ...cat, isActive: true };
    setCategories((prev) => [...prev, newCat]);
    void supabase.from('juntos_categories').insert([
      {
        slug: newCat.slug,
        label: newCat.label,
        short_label: newCat.shortLabel,
        image: newCat.image,
        is_active: true,
      },
    ]);
  };

  const toggleCategoryActive = (slug: string) => {
    setCategories((prev) => {
      const next = prev.map((c) => (c.slug === slug ? { ...c, isActive: !c.isActive } : c));
      const updated = next.find((c) => c.slug === slug);
      if (updated) {
        void supabase
          .from('juntos_categories')
          .update({ is_active: updated.isActive })
          .eq('slug', slug);
      }
      return next;
    });
  };

  const addOccasion = (occ: Omit<OccasionConfig, 'isActive'>) => {
    const newOcc: OccasionConfig = { ...occ, isActive: true };
    setOccasions((prev) => [...prev, newOcc]);
    void supabase.from('juntos_occasions').insert([
      {
        slug: newOcc.slug,
        label: newOcc.label,
        description: newOcc.description,
        is_active: true,
      },
    ]);
  };

  const toggleOccasionActive = (slug: string) => {
    setOccasions((prev) => {
      const next = prev.map((o) => (o.slug === slug ? { ...o, isActive: !o.isActive } : o));
      const updated = next.find((o) => o.slug === slug);
      if (updated) {
        void supabase
          .from('juntos_occasions')
          .update({ is_active: updated.isActive })
          .eq('slug', slug);
      }
      return next;
    });
  };

  // Analytics
  const trackVisit = () => {
    try {
      if (sessionStorage.getItem(KEYS.SESSION_VISITED)) return;
      sessionStorage.setItem(KEYS.SESSION_VISITED, '1');
      setAnalytics((prev) => {
        const next = { ...prev, currentMonthVisits: prev.currentMonthVisits + 1 };
        void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
        return next;
      });
    } catch {
      // Ignore
    }
  };

  const trackProductClick = (productId: string) => {
    setAnalytics((prev) => {
      const curr = prev.productStats[productId] || { clicks: 0, addToCarts: 0 };
      const next = {
        ...prev,
        productStats: {
          ...prev.productStats,
          [productId]: { ...curr, clicks: curr.clicks + 1 },
        },
      };
      void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
      return next;
    });
  };

  const trackAddToCart = (productId: string) => {
    setAnalytics((prev) => {
      const curr = prev.productStats[productId] || { clicks: 0, addToCarts: 0 };
      const next = {
        ...prev,
        productStats: {
          ...prev.productStats,
          [productId]: { ...curr, addToCarts: curr.addToCarts + 1 },
        },
      };
      void supabase.from('juntos_analytics').upsert([{ id: 'global', data: next }]);
      return next;
    });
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
        addOccasion,
        toggleOccasionActive,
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
