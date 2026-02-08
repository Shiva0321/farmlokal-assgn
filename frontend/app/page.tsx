'use client';

import { useEffect, useCallback } from 'react';
import { useProductStore, useUIStore } from '@/lib/store';
import { productApi } from '@/lib/api';
import { ProductFilters as FiltersType } from '@/lib/types';
import ProductGrid from '@/components/ProductGrid';
import ProductFilters from '@/components/ProductFilters';
import Loading from '@/components/Loading';
import { ShoppingBag, TrendingUp, Users, Leaf } from 'lucide-react';

export default function Home() {
  const {
    products,
    categories,
    totalCount,
    nextCursor,
    hasMore,
    filters,
    pagination,
    isLoading,
    error,
    setProducts,
    appendProducts,
    setCategories,
    setTotalCount,
    setNextCursor,
    setHasMore,
    setFilters,
    setPagination,
    setLoading,
    setError,
  } = useProductStore();

  const { addToast } = useUIStore();

  // Fetch products
  const fetchProducts = useCallback(async (append = false) => {
    setLoading(true);
    setError(null);

    try {
      const result = await productApi.getProducts(filters, {
        ...pagination,
        cursor: append ? nextCursor || undefined : undefined,
      });

      if (append) {
        appendProducts(result.data);
      } else {
        setProducts(result.data);
      }

      setTotalCount(result.pagination.total);
      setNextCursor(result.pagination.nextCursor);
      setHasMore(result.pagination.hasMore);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(message);
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination, nextCursor]);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const result = await productApi.getCategories();
      if (result.data) {
        setCategories(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Refetch when filters or pagination changes
  useEffect(() => {
    fetchProducts();
  }, [filters, pagination]);

  // Handle filter changes
  const handleFiltersChange = (newFilters: FiltersType) => {
    setFilters(newFilters);
  };

  // Handle sort changes
  const handleSortChange = (sortBy: string, sortOrder: string) => {
    setPagination({
      ...pagination,
      sortBy: sortBy as 'price' | 'createdAt' | 'name',
      sortOrder: sortOrder as 'asc' | 'desc',
    });
  };

  // Handle load more
  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      fetchProducts(true);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-600 to-green-700 text-white py-16 overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=1600&q=80")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
              Farm Fresh, Delivered Daily
            </h1>
            <p className="text-lg md:text-xl text-white max-w-2xl mx-auto drop-shadow-md">
              Connect directly with local farmers for the freshest milk, dairy, vegetables, 
              fruits, and groceries. Support local, eat fresh!
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">{totalCount.toLocaleString()}</p>
              <p className="text-sm text-green-100">Products</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">500+</p>
              <p className="text-sm text-green-100">Local Farmers</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <Leaf className="w-8 h-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">{categories.length}</p>
              <p className="text-sm text-green-100">Categories</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">24hr</p>
              <p className="text-sm text-green-100">Delivery</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <ProductFilters
          categories={categories}
          onFiltersChange={handleFiltersChange}
          onSortChange={handleSortChange}
          totalCount={totalCount}
        />

        {/* Error State */}
        {error && !isLoading && products.length === 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-6">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => fetchProducts()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading State (initial) */}
        {isLoading && products.length === 0 && (
          <Loading message="Loading products..." />
        )}

        {/* Product Grid */}
        <ProductGrid
          products={products}
          isLoading={isLoading && products.length > 0}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
        />
      </section>
    </div>
  );
}
