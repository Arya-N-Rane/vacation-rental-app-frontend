import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  role: 'USER' | 'HOST' | 'ADMIN';
}

export interface Host {
  createdAt: Date;
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  role: 'HOST';
}

export interface Property {
  id: number;
  title: string;
  description: string;
  location: string;
  price: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  imageUrls?: string[];
  amenities: string[];
  hostId: number;
  hostName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: number;
  propertyId: number;
  userId: number;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  property: Property;
  user: User;
  createdAt: string;
}

export interface Review {
  id: number;
  propertyId: number;
  userId: number;
  rating: number;
  comment: string;
  hostReply?: string;
  property: Property;
  user: User;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface RegisterHostRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface CreatePropertyRequest {
  title: string;
  description: string;
  location: string;
  price: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  imageUrls?: string[];
  amenities: string[];
}

export interface CreateBookingRequest {
  propertyId: number;
  startDate: string;
  endDate: string;
}

export interface CreateReviewRequest {
  propertyId: number;
  rating: number;
  comment: string;
}

export interface SearchParams {
  location?: string;
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
}

// Auth API
export const authAPI = {
  login: (data: LoginRequest) => api.post('/auth/login', data),
  registerUser: (data: RegisterUserRequest) => api.post('/auth/register/user', data),
  registerHost: (data: RegisterHostRequest) => api.post('/auth/register/host', data),
  getProfile: () => api.get('/auth/me'),
};

// User API
export const userAPI = {
  getBookings: (page = 0, size = 20) => api.get(`/user/bookings?page=${page}&size=${size}`),
  createBooking: (data: CreateBookingRequest) => api.post('/user/bookings', data),
  confirmBooking: (id: number) => api.put(`/user/bookings/${id}/confirm`),
  cancelBooking: (id: number) => api.delete(`/user/bookings/${id}`),
  getReviews: (page = 0, size = 20) => api.get(`/user/reviews?page=${page}&size=${size}`),
  createReview: (data: CreateReviewRequest) => api.post('/user/reviews', data),
  deleteReview: (id: number) => api.delete(`/user/reviews/${id}`),
};

// Host API
export const hostAPI = {
  getProfile: () => api.get('/host/profile'),
  getProperties: (page = 0, size = 20) => api.get(`/host/properties?page=${page}&size=${size}`),
  createProperty: (data: CreatePropertyRequest) => api.post('/host/properties', data),
  updateProperty: (id: number, data: CreatePropertyRequest) => api.put(`/host/properties/${id}`, data),
  deleteProperty: (id: number) => api.delete(`/host/properties/${id}`),
  getBookings: (page = 0, size =20) => api.get(`/host/bookings?page=${page}&size=${size}`),
  getReviews: (page = 0, size = 20) => api.get(`/host/reviews?page=${page}&size=${size}`),
  addReviewReply: (id: number, hostReply: string) => api.post(`/host/reviews/${id}/reply`, { hostReply }),
};

// Property API
export const propertyAPI = {
  search: (params: SearchParams) => api.get('/properties/search', { params }),
  getById: (id: number) => api.get(`/properties/${id}`),
};

// Admin API
export const adminAPI = {
  getPendingHosts: (page = 0, size = 20) => api.get(`/admin/hosts/pending?page=${page}&size=${size}`),
  updateHostStatus: (id: number, status: 'APPROVED' | 'REJECTED') => api.put(`/admin/hosts/${id}/status`, { status }),
  getAllHosts: (page = 0, size = 20) => api.get(`/admin/hosts?page=${page}&size=${size}`),
  getAllUsers: (page = 0, size = 20) => api.get(`/admin/users?page=${page}&size=${size}`),
  getAllProperties: (page = 0, size = 20) => api.get(`/admin/properties?page=${page}&size=${size}`),
  getAllBookings: (page = 0, size = 20) => api.get(`/admin/bookings?page=${page}&size=${size}`),
  getAllReviews: (page = 0, size = 20) => api.get(`/admin/reviews?page=${page}&size=${size}`),
  deleteHost: (id: number) => api.delete(`/admin/hosts/${id}`),
  deleteUser: (id: number) => api.delete(`/admin/users/${id}`),
  deleteProperty: (id: number) => api.delete(`/admin/properties/${id}`),
  deleteReview: (id: number) => api.delete(`/admin/reviews/${id}`),
};

export default api;
