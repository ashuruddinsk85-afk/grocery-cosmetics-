export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Grocery' | 'Cosmetics';
  subcategory: string;
  description: string;
  ingredients?: string; // specific for cosmetics
  price: number;
  discountPrice?: number;
  stock: number;
  image: string;
  rating: number;
  reviewsCount: number;
  specifications: Record<string, string>;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFlashSale?: boolean;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerInfo {
  fullName: string;
  mobileNumber: string;
  email: string;
  fullAddress: string;
  district: string;
  state: string;
  pinCode: string;
  orderNotes?: string;
}

export interface Order {
  id: string;
  date: string;
  customerInfo: CustomerInfo;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  tax: number;
  grandTotal: number;
  status: 'Pending' | 'Dispatched' | 'Delivered' | 'Cancelled';
}

export interface PromoCode {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  description: string;
}

export interface User {
  fullName: string;
  email: string;
  mobileNumber: string;
  fullAddress: string;
  district: string;
  state: string;
  pinCode: string;
}
