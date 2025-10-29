'use client';

import React, { useState, useEffect } from 'react';
import { EcwidProduct } from '@/lib/ecwid';

interface EcwidDirectIntegrationProps {
  storeId: string;
  productId?: number;
  mode?: 'store' | 'product' | 'cart';
  className?: string;
}

export default function EcwidDirectIntegration({ 
  storeId, 
  productId, 
  mode = 'store',
  className = '' 
}: EcwidDirectIntegrationProps) {
  const [iframeUrl, setIframeUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Use the correct Ecwid storefront URL pattern
    // For store 118440058, we'll use the subdomain format which is more reliable
    let baseUrl = '';
    
    if (mode === 'product' && productId) {
      // Direct product page
      baseUrl = `https://${storeId}.ecwid.com/#!/p/${productId}`;
    } else if (mode === 'cart') {
      // Shopping cart
      baseUrl = `https://${storeId}.ecwid.com/#!/cart`;
    } else {
      // Main store
      baseUrl = `https://${storeId}.ecwid.com`;
    }

    setIframeUrl(baseUrl);
    setIsLoading(false);
  }, [storeId, productId, mode]);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    console.error('Failed to load Ecwid iframe');
  };

  return (
    <div className={`ecwid-direct-integration ${className}`}>
      {isLoading && (
        <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-600">Loading store...</p>
          </div>
        </div>
      )}
      
      {iframeUrl ? (
        <iframe
          src={iframeUrl}
          width="100%"
          height="600"
          frameBorder="0"
          scrolling="auto"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          className={`rounded-lg border-0 ${isLoading ? 'hidden' : 'block'}`}
          title="Ecwid Store"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation"
        />
      ) : (
        <div className="rounded-lg border-0 text-center text-gray-500 p-6">
          Store URL not available. Please configure your store ID.
        </div>
      )}
      
      <div className="mt-4 text-center text-sm text-gray-600">
        <p>Secure checkout powered by Ecwid</p>
        <p>🔒 SSL encrypted | 💳 All major credit cards accepted</p>
      </div>
    </div>
  );
}

// Direct Buy Component that opens Ecwid in a new window
interface DirectBuyProps {
  storeId: string;
  productId: number;
  quantity?: number;
  className?: string;
  children: React.ReactNode;
}

export function DirectBuyButton({ 
  storeId, 
  productId, 
  quantity = 1, 
  className = '',
  children 
}: DirectBuyProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleClick = async () => {
    setIsOpening(true);
    
    try {
      // Use the working URL pattern for your store
      const storeUrl = `https://${storeId}.ecwid.com/#!/p/${productId}`;
      
      // Try opening in a new window first
      const newWindow = window.open(storeUrl, '_blank', 'width=1000,height=700,scrollbars=yes,resizable=yes');
      
      if (!newWindow) {
        // Popup blocked, redirect in same window
        window.location.href = storeUrl;
      } else {
        // Check if window loaded successfully
        setTimeout(() => {
          try {
            if (newWindow.closed) {
              console.log('Window was closed by user');
            }
          } catch (e) {
            // Cross-origin error, which usually means it loaded successfully
            console.log('Store opened successfully');
          }
        }, 1000);
      }
    } catch (error) {
      console.error('Error opening store:', error);
      // Final fallback - show instructions
      alert(`Please visit our store directly:\nhttps://${storeId}.ecwid.com`);
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isOpening}
      className={className}
    >
      {isOpening ? 'Opening store...' : children}
    </button>
  );
}

// Store URL finder component
export function EcwidStoreURLFinder({ storeId }: { storeId: string }) {
  const [workingUrl, setWorkingUrl] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const testUrls = async () => {
    setTesting(true);
    
    const urlsToTest = [
      `https://app.ecwid.com/storefront/${storeId}`,
      `https://${storeId}.ecwid.com`,
      `https://store.ecwid.com/#!/${storeId}`,
      `https://my.ecwid.com/store/${storeId}`,
    ];

    let foundWorkingUrl = false;

    for (const url of urlsToTest) {
      if (foundWorkingUrl) break;
      
      try {
        // Try to open each URL to see which one works
        const testWindow = window.open(url, `test_${Date.now()}`, 'width=400,height=300');
        if (testWindow) {
          setTimeout(() => {
            if (foundWorkingUrl) {
              testWindow.close();
              return;
            }
            
            try {
              if (!testWindow.closed) {
                testWindow.close();
                setWorkingUrl(url);
                foundWorkingUrl = true;
                return;
              }
            } catch (e) {
              // Cross-origin error usually means it loaded
              testWindow.close();
              setWorkingUrl(url);
              foundWorkingUrl = true;
              return;
            }
          }, 2000);
        }
      } catch (error) {
        console.log(`Failed to test ${url}:`, error);
      }
    }
    
    // Set testing to false after a delay to allow for async operations
    setTimeout(() => {
      setTesting(false);
    }, 3000);
  };

  return (
    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
      <h3 className="font-semibold text-blue-800 mb-2">Store URL Finder</h3>
      <p className="text-sm text-blue-700 mb-3">
        Let's find the correct URL for your Ecwid store:
      </p>
      
      <button
        onClick={testUrls}
        disabled={testing}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 mb-3"
      >
        {testing ? 'Testing URLs...' : 'Find My Store URL'}
      </button>
      
      {workingUrl && (
        <div className="bg-green-50 border border-green-200 p-3 rounded">
          <p className="text-green-800 font-semibold">✅ Working URL found:</p>
          <code className="text-green-700 text-sm">{workingUrl}</code>
        </div>
      )}
      
      <div className="mt-3 text-sm text-blue-600">
        <p><strong>Manual check:</strong> Go to your Ecwid Control Panel → Settings → General → Store Profile to find your public store URL.</p>
      </div>
    </div>
  );
}