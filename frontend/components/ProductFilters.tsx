'use client';

import { useState, useEffect } from 'react';
import { useProductStore } from '@/lib/store';
import { ProductFilters as FiltersType } from '@/lib/types';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import clsx from 'clsx';

interface ProductFiltersProps {
  categories: string[];
  onFiltersChange: (filters: FiltersType) => void;
  onSortChange: (sortBy: string, sortOrder: string) => void;
  totalCount: number;
}

export default function ProductFilters({
  categories,
  onFiltersChange,
  onSortChange,
  totalCount,
}: ProductFiltersProps) {
  const { filters, pagination } = useProductStore();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(filters.search || '');
  const [localFilters, setLocalFilters] = useState<FiltersType>(filters);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        onFiltersChange({ ...localFilters, search: searchValue || undefined });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleFilterChange = (key: keyof FiltersType, value: string | number | undefined) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split('-');
    onSortChange(sortBy, sortOrder);
  };

  const clearFilters = () => {
    setSearchValue('');
    setLocalFilters({});
    onFiltersChange({});
  };

  const hasActiveFilters = 
    localFilters.category || 
    localFilters.minPrice || 
    localFilters.maxPrice || 
    searchValue;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      {/* Top row - Search & Sort */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-shadow text-gray-900 placeholder-gray-400"
          />
          {searchValue && (
            <button
              onClick={() => setSearchValue('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="relative min-w-[180px]">
          <select
            value={`${pagination.sortBy}-${pagination.sortOrder}`}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full appearance-none px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-white text-gray-900"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors',
            isFilterOpen
              ? 'bg-green-50 border-green-500 text-green-700'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          )}
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-green-500 rounded-full" />
          )}
        </button>
      </div>

      {/* Expanded filters */}
      {isFilterOpen && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={localFilters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-white text-gray-900"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Price (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={localFilters.minPrice || ''}
                onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-gray-900 placeholder-gray-400"
              />
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Price (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Any"
                value={localFilters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-gray-900 placeholder-gray-400"
              />
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="w-full px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
        <span>
          Showing {totalCount.toLocaleString()} products
        </span>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-green-600 hover:text-green-700 font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
