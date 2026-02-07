'use client';

import Link from 'next/link';
import { Menu, ShoppingBag, LayoutDashboard, Activity, X } from 'lucide-react';
import { useUIStore } from '@/lib/store';

export default function Header() {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Menu */}
          <div className="flex items-center gap-4">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">FarmLokal</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link 
              href="/" 
              className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors"
            >
              <ShoppingBag size={18} />
              <span>Products</span>
            </Link>
            <Link 
              href="/dashboard" 
              className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors"
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            <Link 
              href="/metrics" 
              className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors"
            >
              <Activity size={18} />
              <span>Metrics</span>
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm text-gray-500">
              Hyperlocal Marketplace
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
