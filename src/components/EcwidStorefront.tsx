'use client';

import React, { useEffect, useRef, useState } from 'react';
import { EcwidProduct } from '@/lib/ecwid';

interface EcwidStorefrontProps {
  storeId: string;
  productId?: number;
  categoryId?: number;
  mode?: 'full' | 'catalog' | 'product' | 'cart';
  className?: string;
}

export default function EcwidStorefront({ 
  storeId, 
  productId, 
  categoryId, 
  mode = 'full',
  className = '' 
}: EcwidStorefrontProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!storeId || typeof window === 'undefined') return;

    const initEcwid = async () => {
      try {
        // Clear any existing storefront
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }

        // Set Ecwid configuration
        window.ecwid_script_defer = true;
        window.ecwid_dynamic_widgets = true;

        // Create Ecwid div based on mode
        let ecwidDiv = '';
        switch (mode) {
          case 'catalog':
            ecwidDiv = `<div id="my-categories-${storeId}"></div><div id="my-products-${storeId}"></div>`;
            break;
          case 'product':
            ecwidDiv = `<div id="my-product-${storeId}"></div>`;
            break;
          case 'cart':
            ecwidDiv = `<div id="my-cart-${storeId}"></div>`;
            break;
          default:
            ecwidDiv = `<div id="my-store-${storeId}"></div>`;
        }

        if (containerRef.current) {
          containerRef.current.innerHTML = ecwidDiv;
        }

        // First try to load Ecwid script
        await loadEcwidScript();
        
      } catch (error) {
        console.error('Failed to initialize Ecwid:', error);
        showFallbackContent();
      }
    };

    const loadEcwidScript = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        // Remove existing script
        const existingScript = document.getElementById('ecwid-script-storefront');
        if (existingScript) {
          existingScript.remove();
        }

        const script = document.createElement('script');
        script.id = 'ecwid-script-storefront';
        script.src = `https://app.ecwid.com/script.js?${storeId}`;
        script.async = true;

        script.onload = () => {
          console.log('Ecwid script loaded successfully');
          
          // Wait for Ecwid to be available
          const checkEcwid = setInterval(() => {
            if (window.Ecwid) {
              clearInterval(checkEcwid);
              
              try {
                // Set initial page if specified
                if (productId && mode === 'product') {
                  window.Ecwid.openPage('product', { id: productId });
                } else if (categoryId) {
                  window.Ecwid.openPage('category', { id: categoryId });
                } else if (mode === 'cart') {
                  window.Ecwid.openPage('cart');
                }
                
                setIsLoaded(true);
                resolve();
              } catch (ecwidError) {
                console.error('Error setting up Ecwid:', ecwidError);
                reject(ecwidError);
              }
            }
          }, 100);

          // Timeout after 10 seconds
          setTimeout(() => {
            clearInterval(checkEcwid);
            if (!window.Ecwid) {
              reject(new Error('Ecwid failed to initialize'));
            }
          }, 10000);
        };

        script.onerror = () => {
          console.error('Failed to load Ecwid script');
          reject(new Error('Script load failed'));
        };

        document.head.appendChild(script);
      });
    };

    const showFallbackContent = () => {
      if (containerRef.current) {
        const fallbackMessage = `
          <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px;">
            <h3 style="color: #666; margin-bottom: 16px;">Loading Store...</h3>
            <p style="color: #888; margin-bottom: 20px;">
              If the store doesn't load, you can visit our store directly:
            </p>
            <a href="https://${storeId}.ecwid.com" 
               target="_blank" 
               style="display: inline-block; background: #e91e63; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">
              Visit Store →
            </a>
          </div>
        `;
        containerRef.current.innerHTML = fallbackMessage;
      }
      setIsLoaded(false);
    };

    initEcwid();

    return () => {
      // Cleanup
      const script = document.getElementById('ecwid-script-storefront');
      if (script) {
        script.remove();
      }
    };
  }, [storeId, productId, categoryId, mode]);

  return (
    <div className={`ecwid-storefront ${className}`}>
      {!isLoaded && (
        <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-600">Loading storefront...</p>
          </div>
        </div>
      )}
      <div ref={containerRef} className="min-h-[400px]" />
    </div>
  );
}

// Quick Buy Button Component
interface QuickBuyButtonProps {
  product: EcwidProduct;
  quantity?: number;
  className?: string;
}

export function QuickBuyButton({ product, quantity = 1, className = '' }: QuickBuyButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '';

  const handleQuickBuy = async () => {
    setIsLoading(true);
    
    try {
      // Direct redirect to Ecwid product page with buy intent
      const buyUrl = `https://store.ecwid.com/#!/${storeId}/p/${product.id}?quantity=${quantity}&buy=1`;
      window.open(buyUrl, '_blank');
    } catch (error) {
      console.error('Error with quick buy:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleQuickBuy}
      disabled={!product.inStock || isLoading}
      className={`bg-pink-600 text-white py-2 px-4 rounded-md hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium ${className}`}
    >
      {isLoading ? 'Opening...' : 'Quick Buy'}
    </button>
  );
}

// Add to Cart Button Component
interface AddToCartButtonProps {
  product: EcwidProduct;
  quantity?: number;
  className?: string;
}

export function AddToCartButton({ product, quantity = 1, className = '' }: AddToCartButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '';

  const handleAddToCart = async () => {
    setIsLoading(true);
    
    try {
      // Direct redirect to Ecwid product page
      const productUrl = `https://store.ecwid.com/#!/${storeId}/p/${product.id}`;
      window.open(productUrl, '_blank');
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={!product.inStock || isLoading}
      className={`bg-white text-pink-600 border border-pink-600 py-2 px-4 rounded-md hover:bg-pink-50 transition-colors disabled:bg-gray-100 disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed font-medium ${className}`}
    >
      {isLoading ? 'Opening...' : 'View Product'}
    </button>
  );
}