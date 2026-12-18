export const API_BASE_URL = 'http://localhost:8080/api/v1';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp?: string;
  fieldErrors?: Record<string, string>;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export type Role = 'ADMIN' | 'MANAGER' | 'CUSTOMER';
export type PaymentMethod = 'CASH' | 'VISA';
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  email: string;
  name: string;
  role: Role;
  userId: number;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ContactMessageRequest {
  name: string;
  email: string;
  message: string;
}

export interface ContactMessageResponse {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface CategoryRequest {
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface Meal {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description?: string;
  price: number;
  available: boolean;
  imageUrls: string[];
  primaryImageUrl?: string;
  createdAt?: string;
}

export interface MealRequest {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  available?: boolean;
  imageUrl?: string;
}

export interface MealSearch {
  name?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
  page?: number;
  size?: number;
}

export interface CartItemRequest {
  mealId: number;
  quantity: number;
}

export interface CartItem {
  mealId: number;
  mealName: string;
  primaryImage?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
  grandTotal: number;
}

export interface OrderItemRequest {
  mealId: number;
  quantity: number;
}

export interface Order {
  id: number;
  orderCode: string;
  status: OrderStatus;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  createdAt: string;
}

export interface Reservation {
  id: number;
  tableId: number;
  tableNumber: number;
  status: ReservationStatus;
  reservationTime: string;
  guests: number;
  createdAt: string;
}

export interface RestaurantTable {
  id: number;
  tableNumber: number;
  capacity: number;
  available: boolean;
}

export interface Review {
  id: number;
  userId: number;
  userName: string;
  mealId: number;
  mealName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Favorite {
  mealId: number;
  mealName: string;
  price: number;
  primaryImage?: string;
  savedAt: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  emailVerified: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalReservations: number;
  pendingOrders: number;
  todayRevenue: number;
  topMeals: TopMeal[];
  topCustomers: TopCustomer[];
}

export interface TopMeal {
  id: number;
  name: string;
  price: number;
  totalOrdered: number;
  totalRevenue: number;
}

export interface TopCustomer {
  id: number;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
}
