'use client';

import React, { useState } from 'react';

interface WorkingEcwidIntegrationProps {
  storeId: string;
  productId?: number;
  className?: string;
}

export default function WorkingEcwidIntegration({ 
  storeId = '118440058', 
  productId,
  className = '' 
}: WorkingEcwidIntegrationProps) {
  const [selectedOption, setSelectedOption] = useState('direct');

  // Working store URLs for your specific store
  const storeBaseUrl = `https://${storeId}.ecwid.com`;
  const productUrl = productId ? `${storeBaseUrl}/#!/p/${productId}` : storeBaseUrl;

  const integrationOptions = [
    {
      id: 'direct',
      name: '🌐 Direct Store Link',
      description: 'Open your store in a new window',
      action: () => {
        const url = productId ? productUrl : storeBaseUrl;
        window.open(url, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
      }
    },
    {
      id: 'embed',
      name: '🖼️ Embedded Store',
      description: 'View store in iframe below',
      action: () => {
        setSelectedOption('embed');
      }
    },
    {
      id: 'redirect',
      name: '↗️ Go to Store',
      description: 'Navigate directly to store',
      action: () => {
        window.location.href = productId ? productUrl : storeBaseUrl;
      }
    }
  ];

  return (
    <div className={`working-ecwid-integration ${className}`}>
      {/* Integration Options */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          🛒 Choose Your Shopping Method
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {integrationOptions.map((option) => (
            <button
              key={option.id}
              onClick={option.action}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-pink-500 hover:bg-pink-50 transition-all text-left group"
            >
              <h4 className="font-semibold text-gray-800 group-hover:text-pink-600 mb-2">
                {option.name}
              </h4>
              <p className="text-sm text-gray-600">
                {option.description}
              </p>
            </button>
          ))}
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <a
            href={storeBaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors flex items-center gap-2"
          >
            🛍️ Shop Now
          </a>
          
          {productId && (
            <>
              <a
                href={`/checkout?product=${productId}&quantity=1`}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                💳 Secure Checkout
              </a>
              
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                👁️ View Product
              </a>
            </>
          )}
          
          <button
            onClick={() => navigator.clipboard.writeText(storeBaseUrl)}
            className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            📋 Copy Store Link
          </button>
        </div>
      </div>

      {/* Embedded Store (if selected) */}
      {selectedOption === 'embed' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gray-100 px-4 py-2 border-b flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              🔗 {productId ? productUrl : storeBaseUrl}
            </span>
            <button
              onClick={() => setSelectedOption('direct')}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          
          <iframe
            src={productId ? productUrl : storeBaseUrl}
            width="100%"
            height="600"
            frameBorder="0"
            className="w-full"
            title="Ecwid Store"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation"
          />
        </div>
      )}

      {/* Store Information */}
      <div className="mt-6 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-3">🔒 Secure Shopping Experience</h3>
        
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <h4 className="font-semibold mb-2">💳 Payment Options</h4>
            <ul className="space-y-1 opacity-90">
              <li>• Lightspeed Payments (2.9% + $0.30)</li>
              <li>• Stripe Processing</li>
              <li>• All major credit cards</li>
              <li>• PayPal & digital wallets</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">🚚 Shipping & Privacy</h4>
            <ul className="space-y-1 opacity-90">
              <li>• Discreet packaging</li>
              <li>• Secure SSL encryption</li>
              <li>• Private billing descriptions</li>
              <li>• Multiple shipping options</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-pink-400">
          <p className="text-center text-pink-100">
            <strong>Store ID:</strong> {storeId} | 
            <strong> Platform:</strong> Ecwid E-commerce | 
            <strong> Security:</strong> PCI DSS Compliant
          </p>
        </div>
      </div>

      {/* Troubleshooting */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-800 mb-2">
          ⚠️ Having Issues?
        </h4>
        <div className="text-sm text-yellow-700 space-y-1">
          <p>• <strong>Popups blocked:</strong> Allow popups for this site</p>
          <p>• <strong>Store not loading:</strong> Try the "Go to Store" option</p>
          <p>• <strong>Payment problems:</strong> Contact support@aphroditetoys.com</p>
          <p>• <strong>Direct store link:</strong> <code className="bg-yellow-100 px-1 rounded">{storeBaseUrl}</code></p>
        </div>
      </div>
    </div>
  );
}

// Simple Buy Now Button
interface BuyNowButtonProps {
  storeId?: string;
  productId?: number;
  className?: string;
  children: React.ReactNode;
  useInternalCheckout?: boolean;
}

export function BuyNowButton({ 
  storeId = '118440058', 
  productId, 
  className = '',
  children,
  useInternalCheckout = true
}: BuyNowButtonProps) {
  const handleClick = () => {
    if (useInternalCheckout && productId) {
      // Redirect to our internal checkout page with Authorize.Net
      window.location.href = `/checkout?product=${productId}&quantity=1`;
    } else {
      // Original Ecwid behavior
      const baseUrl = `https://${storeId}.ecwid.com`;
      const url = productId ? `${baseUrl}/#!/p/${productId}` : baseUrl;
      
      // Try popup first, fallback to redirect
      const popup = window.open(url, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
      
      if (!popup) {
        // Popup blocked, redirect in same window
        window.location.href = url;
      }
    }
  };

  return (
    <button onClick={handleClick} className={className}>
      {children}
    </button>
  );
}