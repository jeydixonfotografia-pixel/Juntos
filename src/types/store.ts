export type CategorySlug =
  | 'todos'
  | 'boxes'
  | 'desayunos'
  | 'flores'
  | 'personalizados'
  | 'joyas';

export type OccasionSlug =
  | 'aniversario'
  | 'cumpleanos'
  | 'pedidas'
  | 'porque-si'
  | 'para-el'
  | 'para-ella';

export type DeliverySlot =
  | 'Mañana (8:00 am - 12:00 pm)'
  | 'Tarde (1:00 pm - 5:00 pm)'
  | 'Noche (6:00 pm - 9:00 pm)';

export interface ProductExtra {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: Exclude<CategorySlug, 'todos'> | string;
  occasions: string[];
  price: number;
  originalPrice?: number;
  badge?: string;
  rating: number;
  reviewCount: number;
  stock: number;
  isBestseller?: boolean;
  isCustomizable: boolean;
  isActive?: boolean;
  images: string[];
  description: string;
  includes: string[];
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  recipientName: string;
  dedicationMessage: string;
  deliveryDate: string;
  deliverySlot: DeliverySlot;
  selectedExtras: ProductExtra[];
  unitPrice: number;
}

export interface LimaDistrict {
  name: string;
  zone: string;
  fee: number;
  sameDayCutoff: string;
}

export interface Review {
  id: string;
  buyerName: string;
  district: string;
  productName: string;
  rating: number;
  comment: string;
  image: string;
  date: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type OrderStatus = 'Pendiente' | 'En preparación' | 'En camino' | 'Entregado';

export interface OrderItemSummary {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  recipientName: string;
  dedicationMessage: string;
  deliveryDate: string;
  deliverySlot: string;
  extras: string[];
}

export interface Order {
  id: string;
  orderCode: string;
  createdAt: string;
  customerEmail?: string;
  senderName: string;
  senderPhone: string;
  recipientPhone: string;
  district: string;
  address: string;
  deliveryFee: number;
  subtotal: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  items: OrderItemSummary[];
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface ProductStats {
  clicks: number;
  addToCarts: number;
}

export interface WeeklyComparisonPoint {
  label: string;
  currentMonth: number;
  lastMonth: number;
  ordersCurrent: number;
  ordersLast: number;
}

export interface StoreAnalytics {
  currentMonthVisits: number;
  lastMonthVisits: number;
  lastMonthRevenue: number;
  lastMonthOrders: number;
  weeklyComparison: WeeklyComparisonPoint[];
  productStats: Record<string, ProductStats>;
}

export interface CategoryConfig {
  slug: string;
  label: string;
  shortLabel: string;
  image: string;
  isActive: boolean;
}

export interface OccasionConfig {
  slug: string;
  label: string;
  description: string;
  isActive: boolean;
}
