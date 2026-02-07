import { create } from 'zustand';
import { Product, ProductFilters, PaginationParams } from './types';

interface ProductState {
  // Data
  products: Product[];
  categories: string[];
  totalCount: number;
  
  // Pagination
  nextCursor: string | null;
  hasMore: boolean;
  
  // Filters
  filters: ProductFilters;
  pagination: PaginationParams;
  
  // UI State
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setProducts: (products: Product[]) => void;
  appendProducts: (products: Product[]) => void;
  setCategories: (categories: string[]) => void;
  setTotalCount: (count: number) => void;
  setNextCursor: (cursor: string | null) => void;
  setHasMore: (hasMore: boolean) => void;
  setFilters: (filters: ProductFilters) => void;
  setPagination: (pagination: PaginationParams) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetFilters: () => void;
}

const defaultPagination: PaginationParams = {
  limit: 20,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const useProductStore = create<ProductState>((set) => ({
  // Initial state
  products: [],
  categories: [],
  totalCount: 0,
  nextCursor: null,
  hasMore: false,
  filters: {},
  pagination: defaultPagination,
  isLoading: false,
  error: null,

  // Actions
  setProducts: (products) => set({ products }),
  appendProducts: (newProducts) => 
    set((state) => ({ products: [...state.products, ...newProducts] })),
  setCategories: (categories) => set({ categories }),
  setTotalCount: (totalCount) => set({ totalCount }),
  setNextCursor: (nextCursor) => set({ nextCursor }),
  setHasMore: (hasMore) => set({ hasMore }),
  setFilters: (filters) => set({ filters, products: [], nextCursor: null }),
  setPagination: (pagination) => set({ pagination, products: [], nextCursor: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  resetFilters: () => set({ 
    filters: {}, 
    pagination: defaultPagination, 
    products: [], 
    nextCursor: null 
  }),
}));

// ==================== UI Store ====================
interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  theme: 'light',
  toasts: [],

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
  addToast: (message, type) => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    // Auto-remove after 5 seconds
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 5000);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
