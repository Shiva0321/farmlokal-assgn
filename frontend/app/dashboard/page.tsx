'use client';

import { useEffect, useState } from 'react';
import { productApi, systemApi } from '@/lib/api';
import { LayoutDashboard, Package, TrendingUp, Activity, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

interface DashboardStats {
  totalProducts: number;
  categories: string[];
  apiHealth: string;
  isLoading: boolean;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    categories: [],
    apiHealth: 'unknown',
    isLoading: true,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    setIsRefreshing(true);
    try {
      const [countRes, categoriesRes, healthRes] = await Promise.all([
        productApi.getCount(),
        productApi.getCategories(),
        systemApi.getHealth(),
      ]);

      setStats({
        totalProducts: countRes.data?.count || 0,
        categories: categoriesRes.data || [],
        apiHealth: healthRes.status,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      setStats((prev) => ({ ...prev, isLoading: false, apiHealth: 'error' }));
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard className="w-7 h-7 text-green-600" />
            Dashboard
          </h1>
          <p className="mt-1 text-gray-600">
            Overview of your FarmLokal marketplace
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={clsx('w-4 h-4', isRefreshing && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.isLoading ? '...' : stats.totalProducts.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Products in database
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Categories</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.isLoading ? '...' : stats.categories.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Product categories
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">API Status</p>
              <p className={clsx(
                'text-3xl font-bold mt-1 capitalize',
                stats.apiHealth === 'healthy' ? 'text-green-600' : 'text-red-600'
              )}>
                {stats.isLoading ? '...' : stats.apiHealth}
              </p>
            </div>
            <div className={clsx(
              'w-12 h-12 rounded-lg flex items-center justify-center',
              stats.apiHealth === 'healthy' ? 'bg-green-100' : 'bg-red-100'
            )}>
              <Activity className={clsx(
                'w-6 h-6',
                stats.apiHealth === 'healthy' ? 'text-green-600' : 'text-red-600'
              )} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Backend health status
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Performance</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                &lt;200ms
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            P95 response time target
          </p>
        </div>
      </div>

      {/* Categories List */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Categories</h2>
        
        {stats.isLoading ? (
          <div className="animate-pulse space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-gray-200 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {stats.categories.map((category) => (
              <div
                key={category}
                className="px-4 py-3 bg-gray-50 rounded-lg text-gray-700 font-medium text-center hover:bg-green-50 hover:text-green-700 transition-colors cursor-pointer"
              >
                {category}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tech Stack */}
      <div className="mt-8 bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 text-white">
        <h2 className="text-lg font-semibold mb-4">Tech Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <p className="font-medium">Backend</p>
            <p className="text-sm text-gray-300 mt-1">Node.js + Express + TypeScript</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="font-medium">Database</p>
            <p className="text-sm text-gray-300 mt-1">MySQL with optimized indexes</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="font-medium">Caching</p>
            <p className="text-sm text-gray-300 mt-1">Redis for tokens & data</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="font-medium">Frontend</p>
            <p className="text-sm text-gray-300 mt-1">Next.js + Tailwind CSS</p>
          </div>
        </div>
      </div>
    </div>
  );
}
