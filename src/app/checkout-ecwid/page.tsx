'use client';

import React, { useState } from 'react';
import Header, { Footer } from '@/components/Layout';
import WorkingEcwidIntegration from '@/components/WorkingEcwidIntegration';
import EcwidDirectIntegration, { DirectBuyButton, EcwidStoreURLFinder } from '@/components/EcwidDirectIntegration';
import EcwidStorefront from '@/components/EcwidStorefront';

export default function EcwidCheckoutPage() {
  const [selectedMethod, setSelectedMethod] = useState('working');
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '118440058';
  const sampleProductId = 769013277;

  // Get product info from URL params
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const productIdFromUrl = urlParams.get('productId');
  const productName = urlParams.get('productName');
  const price = urlParams.get('price');

  const currentProductId = productIdFromUrl ? parseInt(productIdFromUrl) : sampleProductId;

  const integrationMethods = [
    {
      id: 'working',
      name: '✅ Recommended Method',
      description: 'Guaranteed working store integration',
      component: <WorkingEcwidIntegration storeId={storeId} productId={currentProductId} className="w-full" />
    },
    {
      id: 'direct',
      name: 'Direct Iframe Integration',
      description: 'Embed the store directly in an iframe',
      component: <EcwidDirectIntegration storeId={storeId} className="w-full" />
    },
    {
      id: 'widget',
      name: 'Ecwid Widget',
      description: 'Use Ecwid\'s JavaScript widget',
      component: <EcwidStorefront storeId={storeId} mode="cart" className="min-h-[600px]" />
    },
    {
      id: 'popup',
      name: 'Popup Store',
      description: 'Open store in a new window/popup',
      component: (
        <div className="text-center py-8">
          <DirectBuyButton
            storeId={storeId}
            productId={currentProductId}
            className="bg-pink-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-pink-700 transition-colors"
          >
            🛒 Open Store in New Window
          </DirectBuyButton>
          <p className="mt-4 text-gray-600">
            This will open your store in a new window for a seamless shopping experience.
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🛍️ Complete Your Purchase</h1>
          <p className="text-gray-600">
            Choose your preferred shopping method below
          </p>
          {productName && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800">Selected Product:</h3>
              <p className="text-blue-700">{decodeURIComponent(productName)} - ${price}</p>
            </div>
          )}
          <div className="mt-4">
            <a 
              href="/payment-info" 
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              ℹ️ Learn how payments work in this system
            </a>
          </div>
        </div>

        {/* URL Finder Tool */}
        <div className="mb-8">
          <EcwidStoreURLFinder storeId={storeId} />
        </div>

        {/* Method Selector */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Shopping Methods
          </h2>
          
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {integrationMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelectedMethod(method.id)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  selectedMethod === method.id
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <h3 className="font-semibold text-gray-800 mb-2">
                  {method.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {method.description}
                </p>
              </button>
            ))}
          </div>

          {/* Display Selected Method */}
          <div className="border-t pt-6">
            <h3 className="text-xl font-semibold mb-4">
              {integrationMethods.find(m => m.id === selectedMethod)?.name}
            </h3>
            {integrationMethods.find(m => m.id === selectedMethod)?.component}
          </div>
        </div>

        {/* Direct Store Links */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            🔗 Direct Store Access
          </h2>
          <p className="text-gray-600 mb-4">
            If the above methods don't work, try these direct links:
          </p>
          
          <div className="space-y-3">
            {[
              `https://app.ecwid.com/storefront/${storeId}`,
              `https://${storeId}.ecwid.com`,
              `https://store.ecwid.com/#!/${storeId}`,
              `https://my.ecwid.com/store/${storeId}`,
            ].map((url, index) => (
              <div key={index} className="flex items-center gap-3">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-gray-50 px-4 py-2 rounded-lg text-blue-600 hover:bg-gray-100 transition-colors"
                >
                  {url}
                </a>
                <button
                  onClick={() => navigator.clipboard.writeText(url)}
                  className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Trust Badges */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">🔒 Secure Shopping</h2>
            <p className="text-pink-100 mb-4">
              Your purchase is protected with industry-standard encryption
            </p>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl mb-2">🛡️</div>
                <h3 className="font-semibold">SSL Security</h3>
                <p className="text-sm text-pink-100">256-bit encryption</p>
              </div>
              <div>
                <div className="text-3xl mb-2">💳</div>
                <h3 className="font-semibold">Multiple Payment Options</h3>
                <p className="text-sm text-pink-100">Credit cards, PayPal & more</p>
              </div>
              <div>
                <div className="text-3xl mb-2">📦</div>
                <h3 className="font-semibold">Discreet Shipping</h3>
                <p className="text-sm text-pink-100">Private & secure delivery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            ⚠️ Having trouble accessing the store?
          </h3>
          <div className="text-sm text-yellow-700 space-y-2">
            <p>• <strong>Popup blocked:</strong> Allow popups for this site in your browser settings</p>
            <p>• <strong>Store not loading:</strong> Try disabling ad blockers temporarily</p>
            <p>• <strong>Payment issues:</strong> Ensure you're on a secure connection (https://)</p>
            <p>• <strong>Still having problems:</strong> Contact us at support@aphroditetoys.com</p>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="mt-4 text-center text-sm text-gray-600">
          <p>
            Your purchase will appear as "ECWID" on your credit card statement. 
            All orders are shipped discreetly in unmarked packaging.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}