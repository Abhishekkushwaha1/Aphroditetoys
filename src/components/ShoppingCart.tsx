'use client';

import React, { useState } from 'react';
import { ShoppingCart, X, Plus, Minus } from 'lucide-react';
import { useEcwidCart } from '@/lib/ecwid-cart';
import { formatPrice } from '@/lib/ecwid';

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShoppingCartDrawer({ isOpen, onClose }: ShoppingCartProps) {
  const { cart, loading, clearCart, openCheckout } = useEcwidCart();

  const handleCheckout = () => {
    openCheckout();
    onClose();
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      await clearCart();
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Cart Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            Shopping Cart ({cart.itemsCount})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Your cart is empty</h3>
              <p className="mt-1 text-sm text-gray-500">
                Start adding some products to your cart.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.items.map((item) => (
                <div key={`${item.id}-${JSON.stringify(item.options)}`} className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg">
                  {/* Product Image */}
                  <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-md overflow-hidden">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {item.name}
                    </h4>
                    {item.options && Object.keys(item.options).length > 0 && (
                      <div className="mt-1">
                        {Object.entries(item.options).map(([key, value]) => (
                          <p key={key} className="text-xs text-gray-500">
                            {key}: {value}
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {formatPrice(item.price)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Qty: {item.quantity}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div className="border-t p-4 space-y-4">
            {/* Total */}
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total:</span>
              <span>{formatPrice(cart.total)}</span>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-pink-600 text-white py-3 px-4 rounded-md hover:bg-pink-700 transition-colors disabled:bg-gray-400 font-medium"
              >
                {loading ? 'Processing...' : 'Proceed to Checkout'}
              </button>
              
              <button
                onClick={handleClearCart}
                disabled={loading}
                className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors disabled:bg-gray-50 text-sm"
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// Cart Icon Component for Header
interface CartIconProps {
  onClick: () => void;
  className?: string;
}

export function CartIcon({ onClick, className = '' }: CartIconProps) {
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '';

  const handleCartClick = () => {
    // Redirect directly to Ecwid cart or checkout page
    if (onClick) {
      onClick();
    } else {
      window.open(`/checkout`, '_blank');
    }
  };

  return (
    <button
      onClick={handleCartClick}
      className={`relative p-2 text-gray-700 hover:text-pink-600 transition-colors ${className}`}
      title="Shopping Cart"
    >
      <ShoppingCart className="w-6 h-6" />
      {/* Note: Real-time cart count requires Ecwid JavaScript API integration */}
    </button>
  );
}