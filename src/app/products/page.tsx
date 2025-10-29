'use client';

import React, { useState, useEffect } from 'react';
import Header, { Footer } from '@/components/Layout';
import CategoryNavigation from '@/components/CategoryNavigation';
import { ProductGrid } from '@/components/ProductCard';
import { getEcwidClient, EcwidProduct, isDevelopmentMode, isEcwidConfigured } from '@/lib/ecwid';
import { MockEcwidClient } from '@/lib/mock-data';

export default function ProductsPage() {
  const [products, setProducts] = useState<EcwidProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [usingMockData, setUsingMockData] = useState(false);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        let response;
        
        // Use mock data in development if Ecwid is not configured or fails
        if (isDevelopmentMode && !isEcwidConfigured()) {
          console.warn('Ecwid not configured, using mock data');
          setUsingMockData(true);
          const mockClient = new MockEcwidClient();
          if (searchQuery) {
            response = await mockClient.searchProducts(searchQuery, {
              categoryId: selectedCategoryId || undefined,
            });
          } else {
            response = await mockClient.getProducts({
              categoryId: selectedCategoryId || undefined,
              limit: 50,
              enabled: true,
              inStock: true,
            });
          }
        } else {
          try {
            const ecwidClient = getEcwidClient();
            if (searchQuery) {
              response = await ecwidClient.searchProducts(searchQuery, {
                categoryId: selectedCategoryId || undefined,
              });
            } else {
              response = await ecwidClient.getProducts({
                categoryId: selectedCategoryId || undefined,
                limit: 50,
                enabled: true,
                inStock: true,
              });
            }
          } catch (apiError) {
            console.error('Ecwid API failed, falling back to mock data:', apiError);
            if (isDevelopmentMode) {
              setUsingMockData(true);
              const mockClient = new MockEcwidClient();
              if (searchQuery) {
                response = await mockClient.searchProducts(searchQuery, {
                  categoryId: selectedCategoryId || undefined,
                });
              } else {
                response = await mockClient.getProducts({
                  categoryId: selectedCategoryId || undefined,
                  limit: 50,
                  enabled: true,
                  inStock: true,
                });
              }
            } else {
              throw apiError;
            }
          }
        }
        
        setProducts(response.items);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategoryId, searchQuery]);

  const handleCategorySelect = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setSearchQuery(''); // Clear search when changing category
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={handleSearch} />
      
      {/* Development Banner */}
      {usingMockData && isDevelopmentMode && (
        <div className="bg-yellow-400 text-black px-4 py-2 text-center text-sm">
          🚧 <strong>Development Mode:</strong> Using demo data. 
          <a href="/test" className="underline ml-2">Configure Ecwid API</a> for real products.
        </div>
      )}

      {/* Category Navigation */}
      <CategoryNavigation 
        selectedCategoryId={selectedCategoryId || undefined}
        onCategorySelect={handleCategorySelect}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          {searchQuery ? (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Search Results for "{searchQuery}"
              </h1>
              {selectedCategoryId && (
                <p className="text-gray-600">in selected category</p>
              )}
            </div>
          ) : selectedCategoryId ? (
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Category Products
            </h1>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                All Products
              </h1>
              <p className="text-gray-600">
                Discover our complete collection of intimate wellness products
              </p>
            </div>
          )}
          
          <p className="text-gray-600 mt-2">
            {loading ? 'Loading...' : `${products.length} products found`}
          </p>
        </div>

        {/* Products Grid */}
        <ProductGrid products={products} loading={loading} />

        {/* Trust Section */}
        <section className="py-16 bg-white rounded-lg shadow-sm mt-12">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              Shop with Confidence
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-pink-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">🔒</span>
                </div>
                <h3 className="font-semibold mb-1">Secure Checkout</h3>
                <p className="text-sm text-gray-600">SSL encrypted payments</p>
              </div>
              <div className="text-center">
                <div className="bg-pink-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">📦</span>
                </div>
                <h3 className="font-semibold mb-1">Discreet Shipping</h3>
                <p className="text-sm text-gray-600">Unmarked packaging</p>
              </div>
              <div className="text-center">
                <div className="bg-pink-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">⭐</span>
                </div>
                <h3 className="font-semibold mb-1">Premium Quality</h3>
                <p className="text-sm text-gray-600">Body-safe materials</p>
              </div>
              <div className="text-center">
                <div className="bg-pink-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">💬</span>
                </div>
                <h3 className="font-semibold mb-1">Expert Support</h3>
                <p className="text-sm text-gray-600">Friendly customer service</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}