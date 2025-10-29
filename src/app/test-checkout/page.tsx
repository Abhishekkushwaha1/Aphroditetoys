'use client';

import React from 'react';
import Header, { Footer } from '@/components/Layout';
import { BuyNowButton } from '@/components/WorkingEcwidIntegration';

export default function TestCheckoutPage() {
  const testProducts = [
    {
      id: 769012983,
      name: "SPANISH FLY LIQUID-STRAWBERRY",
      price: 9.99
    },
    {
      id: 769012221,
      name: "Test Product 2",
      price: 19.99
    },
    {
      id: 123456789,
      name: "Test Product 3 (Mock)",
      price: 29.99
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🧪 Test Checkout Flow</h1>
          <p className="text-gray-600">
            Test the checkout functionality with different products
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
              <p className="text-2xl font-bold text-pink-600 mb-4">${product.price}</p>
              <p className="text-sm text-gray-600 mb-4">Product ID: {product.id}</p>
              
              <div className="space-y-3">
                <BuyNowButton
                  productId={product.id}
                  useInternalCheckout={true}
                  className="w-full bg-pink-600 text-white py-2 px-4 rounded-md hover:bg-pink-700 transition-colors"
                >
                  💳 Secure Checkout
                </BuyNowButton>
                
                <BuyNowButton
                  productId={product.id}
                  useInternalCheckout={false}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                >
                  🛍️ Ecwid Store
                </BuyNowButton>

                <a
                  href={`/product/${product.id}`}
                  className="block w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors text-center"
                >
                  👁️ View Details
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">✅ Fixed Issues</h2>
          <ul className="space-y-2 text-blue-800">
            <li>• <strong>TypeError:</strong> Fixed `Cannot read properties of undefined (reading 'price')`</li>
            <li>• <strong>Payment Component:</strong> Updated to accept individual props instead of product object</li>
            <li>• <strong>Error Handling:</strong> Added proper fallback and validation</li>
            <li>• <strong>Environment Validation:</strong> Added checks for Authorize.Net credentials</li>
            <li>• <strong>Alternative Checkout:</strong> Added Ecwid fallback option</li>
            <li>• <strong>Payment Errors:</strong> Added user-friendly error display</li>
          </ul>
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-green-900 mb-4">🔧 How It Works Now</h2>
          <ol className="space-y-2 text-green-800 list-decimal list-inside">
            <li>Click "Secure Checkout" → Routes to `/checkout?product=ID&quantity=1`</li>
            <li>Checkout page fetches product data from Ecwid API</li>
            <li>Order summary displays with product details</li>
            <li>Payment form collects billing information</li>
            <li>Form submits to Authorize.Net for secure processing</li>
            <li>User redirected to success/failure pages</li>
          </ol>
        </div>

        <div className="mt-6 text-center">
          <a
            href="/"
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}