'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { X, ShoppingCart, Package, Plus, Minus } from 'lucide-react';
import { useState } from 'react';

interface ProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const isLowStock = product.stock < 20;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = () => {
    alert(`✅ Added ${quantity}x "${product.name}" to cart!\n\nTotal: ${formatPrice(product.price * quantity)}`);
    onClose();
  };

  const incrementQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div
            className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-auto overflow-hidden animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-gray-100 transition-colors shadow-lg"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            <div className="grid md:grid-cols-2 gap-6 p-6">
              {/* Left: Image */}
              <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
                
                {/* Category Badge */}
                <span className="absolute top-4 left-4 px-3 py-1.5 text-sm font-medium bg-white/95 backdrop-blur-sm rounded-full text-gray-700 shadow-md">
                  {product.category}
                </span>

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="px-4 py-2 bg-red-500 text-white font-semibold rounded-full shadow-lg">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Details */}
              <div className="flex flex-col">
                <div className="flex-1">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    {product.name}
                  </h2>

                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Price */}
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-green-600">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-gray-500 text-sm ml-2">per unit</span>
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center gap-2 mb-6">
                    <Package 
                      size={18} 
                      className={isLowStock ? 'text-orange-500' : 'text-gray-400'} 
                    />
                    <span className={`text-sm font-medium ${
                      isOutOfStock 
                        ? 'text-red-600' 
                        : isLowStock 
                        ? 'text-orange-600' 
                        : 'text-gray-600'
                    }`}>
                      {isOutOfStock 
                        ? 'Out of Stock' 
                        : isLowStock 
                        ? `Only ${product.stock} left - Order soon!` 
                        : `${product.stock} units available`
                      }
                    </span>
                  </div>

                  {/* Quantity Selector */}
                  {!isOutOfStock && (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={decrementQuantity}
                          disabled={quantity <= 1}
                          className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <Minus size={18} />
                        </button>
                        <span className="text-xl font-semibold min-w-[3rem] text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={incrementQuantity}
                          disabled={quantity >= product.stock}
                          className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Product Info */}
                  <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium text-gray-900">{product.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Product ID:</span>
                      <span className="font-medium text-gray-900">#{product.id}</span>
                    </div>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  {!isOutOfStock && (
                    <div className="flex items-center justify-between mb-3 text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="text-xl font-bold text-gray-900">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                  >
                    <ShoppingCart size={20} />
                    {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
