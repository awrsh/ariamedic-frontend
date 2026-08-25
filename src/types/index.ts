export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  productCount: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  brandSlug: string;
  category: string;
  categorySlug: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice?: number;
  discountPercent?: number;
  images: string[];
  rating: number;
  reviewsCount: number;
  stock: number;
  specifications: ProductSpecification[];
  tags: string[];
  usage: string;
  reviews: ProductReview[];
  faqs: ProductFAQ[];
  isBestSeller?: boolean;
  isSpecialOffer?: boolean;
  offerEndsAt?: string;
  digikalaUrl?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserAddress {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  date: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  items: CartItem[];
  total: number;
  trackingCode?: string;
}

export interface User {
  name: string;
  email: string;
  phone: string;
  walletBalance: number;
  addresses: UserAddress[];
  orders: Order[];
}

export interface NeedCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  products: string[];
  color: string;
}

export type SortOption =
  | "popular"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating";

export interface ProductFilters {
  brands: string[];
  categories: string[];
  minPrice: number;
  maxPrice: number;
  inStock: boolean;
  minRating: number;
  tags: string[];
}

export interface CheckoutStep {
  id: number;
  title: string;
  description: string;
}
