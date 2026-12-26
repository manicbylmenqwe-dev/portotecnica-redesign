export type RouteView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'compare'
  | 'favorites'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'service'
  | 'delivery'
  | 'contacts'
  | 'legal'
  | 'prototypes';

export type AccountTab =
  | 'overview'
  | 'orders'
  | 'equipment'
  | 'service'
  | 'companies'
  | 'addresses'
  | 'documents'
  | 'favorites'
  | 'consents'
  | 'notifications';

export type LegalDocId =
  | 'offer'
  | 'privacy'
  | 'consent-pdn'
  | 'consent-marketing'
  | 'recommendations'
  | 'cookies'
  | 'warranty'
  | 'claims'
  | 'delivery-rules';

export interface ProductSpec {
  label: string;
  value: string;
  group: 'Основные' | 'Гидравлика и питание' | 'Габариты и конструкция';
}

export interface ProductReview {
  id: string;
  author: string;
  company?: string;
  date: string;
  rating: number;
  pros: string;
  cons: string;
  comment: string;
  verified: boolean;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'on_order';

export interface Product {
  id: number;
  sku: string;
  name: string;
  shortName: string;
  brand: string;
  categoryId: string;
  subcategory: string;
  price: number;
  oldPrice?: number;
  image: string;
  sourceUrl: string;
  stockStatus: StockStatus;
  stockQty: number;
  warehouseLabel: string;
  deliveryDays: number;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  kitContents: string[];
  relatedIds: number[];
  documents: { title: string; type: string; size: string }[];
  manufacturer: string;
  country: string;
  importer: string;
  warrantyMonths: number;
  serviceLifeYears: number;
  certification: string;
  voltage?: '220 В' | '380 В' | 'АКБ' | 'Бензин' | 'Пневмо' | 'Нет';
  pressureBar?: number;
  flowLph?: number;
  powerKw?: number;
  heated?: boolean;
  turbines?: number;
  isPromo?: boolean;
  isPopular?: boolean;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  searchKeywords: string[];
}

export interface Category {
  id: string;
  sourceId: number;
  name: string;
  shortName: string;
  description: string;
  subcategories: string[];
  featuredImage: string;
  productCountLabel: string;
  iconName: string;
  hasLocalProducts: boolean;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export type CustomerType = 'b2c' | 'b2b';

export type PaymentMethod = 'sbp' | 'card' | 'invoice' | 'cash';

export type DeliveryMethod = 'courier_msk' | 'pickup' | 'tk_russia';

export interface CompanyProfile {
  id: string;
  name: string;
  inn: string;
  kpp: string;
  ogrn: string;
  legalAddress: string;
  bankName: string;
  bik: string;
  checkingAccount: string;
  correspondentAccount: string;
  isDefault: boolean;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  city: string;
  street: string;
  contactName: string;
  phone: string;
  note: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'new'
  | 'awaiting_payment'
  | 'paid'
  | 'in_transit'
  | 'ready_pickup'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customerType: CustomerType;
  companyName?: string;
  companyInn?: string;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  trackingCode?: string;
  carrierName?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  vatAmount: number;
  receiptNumber?: string;
  fiscalSign?: string;
  documents: { title: string; kind: 'invoice' | 'upd' | 'receipt' | 'warranty' }[];
  timeline: { date: string; title: string; detail: string; done: boolean }[];
}

export interface EquipmentUnit {
  id: string;
  productId: number;
  name: string;
  sku: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyUntil: string;
  lastServiceDate: string;
  nextServiceDate: string;
  location: string;
  hoursWorked: number;
  status: 'ok' | 'service_soon' | 'in_repair';
}

export interface ServiceRequest {
  id: string;
  createdAt: string;
  equipmentName: string;
  serialNumber: string;
  issueType: 'Плановое ТО' | 'Гарантийный ремонт' | 'Постгарантийный ремонт' | 'Заказ запчасти';
  description: string;
  status: 'accepted' | 'diagnostics' | 'waiting_parts' | 'completed';
  updatedAt: string;
  estimateNote: string;
}

export interface UserNotification {
  id: string;
  date: string;
  title: string;
  body: string;
  category: 'order' | 'service' | 'document' | 'system';
  read: boolean;
}

export interface ConsentState {
  pdnProcessing: boolean;
  pdnTimestamp: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  marketingTimestamp?: string;
  analyticsCookies: boolean;
  recommendationPersonalization: boolean;
  cookieBannerAnswered: boolean;
}

export interface AccountProfile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  customerType: CustomerType;
  registeredAt: string;
  bonusPoints: number;
}
