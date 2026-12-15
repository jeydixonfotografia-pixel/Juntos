import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_CUSTOMER,
  INITIAL_ANALYTICS,
  INITIAL_OCCASIONS,
  INITIAL_ORDERS,
} from '../data/adminSeeds';
import { CATEGORIES, PRODUCTS } from '../data/products';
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
  // Global GitHub Pages Publish Sync
  hasUnpublishedChanges: boolean;
  isAutoPublishing: boolean;
  lastPublishError: string | null;
  publishToGitHub: (token: string) => Promise<{ ok: boolean; error?: string }>;
  exportStoreJson: () => string;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const KEYS = {
  PRODUCTS: 'juntos_store_products_v1',
  ORDERS: 'juntos_store_orders_v3',
  ANALYTICS: 'juntos_store_analytics_v1',
  CATEGORIES: 'juntos_store_categories_v1',
  OCCASIONS: 'juntos_store_occasions_v1',
  SESSION_VISITED: 'juntos_session_visited_v1',
  CUSTOMERS: 'juntos_customers_v2',
  CURRENT_CUSTOMER: 'juntos_current_customer_v2',
  DIRTY_FLAG: 'juntos_admin_dirty_v1',
  GH_TOKEN: 'juntos_gh_publish_token_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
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

  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEYS.DIRTY_FLAG) === '1';
    } catch {
      return false;
    }
  });
  const [isAutoPublishing, setIsAutoPublishing] = useState(false);
  const [lastPublishError, setLastPublishError] = useState<string | null>(null);

  const pushSnapshotToGitHub = async (
    token: string,
    snapshot: { products: Product[]; categories: CategoryConfig[]; occasions: OccasionConfig[] }
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanToken = token.trim();
    if (!cleanToken) {
      return { ok: false, error: 'Ingresa tu Personal Access Token de GitHub.' };
    }

    const apiUrl =
      'https://api.github.com/repos/jeydixonfotografia-pixel/Juntos/contents/public/store-data.json';

    try {
      const getRes = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json',
        },
      });

      let sha: string | undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      } else if (getRes.status !== 404) {
        const errData = await getRes.json().catch(() => ({}));
        return {
          ok: false,
          error: errData.message || `Error ${getRes.status} al conectar con GitHub.`,
        };
      }

      const jsonStr = JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          ...snapshot,
        },
        null,
        2
      );
      const utf8Bytes = new TextEncoder().encode(jsonStr);
      let binary = '';
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      const contentBase64 = btoa(binary);

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Auto-publish catalog updates from Juntos Admin Dashboard',
          content: contentBase64,
          branch: 'main',
          ...(sha ? { sha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        return {
          ok: false,
          error: errData.message || `No se pudo publicar (HTTP ${putRes.status}).`,
        };
      }

      setHasUnpublishedChanges(false);
      setLastPublishError(null);
      try {
        localStorage.removeItem(KEYS.DIRTY_FLAG);
      } catch {
        // Ignore
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Error de red al conectar con GitHub.' };
    }
  };

  const markDirtyAndAutoPublish = (
    nextSnapshot: { products: Product[]; categories: CategoryConfig[]; occasions: OccasionConfig[] }
  ) => {
    setHasUnpublishedChanges(true);
    try {
      localStorage.setItem(KEYS.DIRTY_FLAG, '1');
      const savedToken = localStorage.getItem(KEYS.GH_TOKEN);
      if (savedToken && savedToken.trim()) {
        setIsAutoPublishing(true);
        setLastPublishError(null);
        void pushSnapshotToGitHub(savedToken, nextSnapshot).then((res) => {
          setIsAutoPublishing(false);
          if (!res.ok) {
            setLastPublishError(res.error || 'Error al auto-publicar');
          }
        });
      }
    } catch {
      // Ignore
    }
  };

  // Sync latest published catalog from public/store-data.json for all visitors
  useEffect(() => {
    const isDirty = (() => {
      try {
        return localStorage.getItem(KEYS.DIRTY_FLAG) === '1';
      } catch {
        return false;
      }
    })();
    if (isDirty) return;

    fetch(`${import.meta.env.BASE_URL}store-data.json?v=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.occasions) && data.occasions.length > 0) {
          setOccasions(data.occasions);
        }
      })
      .catch(() => {
        // Fallback to local/seed data offline
      });
  }, []);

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

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Ignore quota errors
    }
  }, [products]);

  // Real-time sync across open tabs in the same browser
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === KEYS.PRODUCTS && e.newValue) {
        try {
          setProducts(JSON.parse(e.newValue) as Product[]);
        } catch {
          // Ignore
        }
      }
      if (e.key === KEYS.ORDERS && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue) as Order[]);
        } catch {
          // Ignore
        }
      }
      if (e.key === KEYS.CATEGORIES && e.newValue) {
        try {
          setCategories(JSON.parse(e.newValue) as CategoryConfig[]);
        } catch {
          // Ignore
        }
      }
      if (e.key === KEYS.OCCASIONS && e.newValue) {
        try {
          setOccasions(JSON.parse(e.newValue) as OccasionConfig[]);
        } catch {
          // Ignore
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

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

  const activeProducts = products.filter((p) => p.isActive !== false);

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
    return { ok: true };
  };

  const addProduct = (payload: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => {
    const newProduct: Product = {
      ...payload,
      id: `jnt-${Date.now().toString().slice(-5)}`,
      rating: 5.0,
      reviewCount: 0,
      isActive: payload.isActive ?? true,
    };
    const next = [newProduct, ...products];
    setProducts(next);
    markDirtyAndAutoPublish({ products: next, categories, occasions });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const next = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
    setProducts(next);
    markDirtyAndAutoPublish({ products: next, categories, occasions });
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
    const next = [copy, ...products];
    setProducts(next);
    markDirtyAndAutoPublish({ products: next, categories, occasions });
  };

  const toggleProductActive = (id: string) => {
    const next = products.map((p) => (p.id === id ? { ...p, isActive: p.isActive === false } : p));
    setProducts(next);
    markDirtyAndAutoPublish({ products: next, categories, occasions });
  };

  const deleteProduct = (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    markDirtyAndAutoPublish({ products: next, categories, occasions });
  };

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

    // Update weekly chart's current week bucket
    setAnalytics((prev) => {
      const updatedWeeks = [...prev.weeklyComparison];
      const lastIdx = updatedWeeks.length - 1;
      updatedWeeks[lastIdx] = {
        ...updatedWeeks[lastIdx],
        currentMonth: updatedWeeks[lastIdx].currentMonth + payload.total,
        ordersCurrent: updatedWeeks[lastIdx].ordersCurrent + 1,
      };
      return { ...prev, weeklyComparison: updatedWeeks };
    });

    return orderCode;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const addCategory = (cat: Omit<CategoryConfig, 'isActive'>) => {
    const next = [...categories, { ...cat, isActive: true }];
    setCategories(next);
    markDirtyAndAutoPublish({ products, categories: next, occasions });
  };

  const toggleCategoryActive = (slug: string) => {
    const next = categories.map((c) => (c.slug === slug ? { ...c, isActive: !c.isActive } : c));
    setCategories(next);
    markDirtyAndAutoPublish({ products, categories: next, occasions });
  };

  const addOccasion = (occ: Omit<OccasionConfig, 'isActive'>) => {
    const next = [...occasions, { ...occ, isActive: true }];
    setOccasions(next);
    markDirtyAndAutoPublish({ products, categories, occasions: next });
  };

  const toggleOccasionActive = (slug: string) => {
    const next = occasions.map((o) => (o.slug === slug ? { ...o, isActive: !o.isActive } : o));
    setOccasions(next);
    markDirtyAndAutoPublish({ products, categories, occasions: next });
  };

  const exportStoreJson = () => {
    return JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        products,
        categories,
        occasions,
      },
      null,
      2
    );
  };

  const publishToGitHub = async (token: string): Promise<{ ok: boolean; error?: string }> => {
    return pushSnapshotToGitHub(token, { products, categories, occasions });
  };

  const trackVisit = () => {
    try {
      if (sessionStorage.getItem(KEYS.SESSION_VISITED)) return;
      sessionStorage.setItem(KEYS.SESSION_VISITED, '1');
      setAnalytics((prev) => ({
        ...prev,
        currentMonthVisits: prev.currentMonthVisits + 1,
      }));
    } catch {
      // Ignore
    }
  };

  const trackProductClick = (productId: string) => {
    setAnalytics((prev) => {
      const curr = prev.productStats[productId] || { clicks: 0, addToCarts: 0 };
      return {
        ...prev,
        productStats: {
          ...prev.productStats,
          [productId]: { ...curr, clicks: curr.clicks + 1 },
        },
      };
    });
  };

  const trackAddToCart = (productId: string) => {
    setAnalytics((prev) => {
      const curr = prev.productStats[productId] || { clicks: 0, addToCarts: 0 };
      return {
        ...prev,
        productStats: {
          ...prev.productStats,
          [productId]: { ...curr, addToCarts: curr.addToCarts + 1 },
        },
      };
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
        hasUnpublishedChanges,
        isAutoPublishing,
        lastPublishError,
        publishToGitHub,
        exportStoreJson,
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
