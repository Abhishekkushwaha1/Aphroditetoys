'use client';

import React, { useState, useEffect } from 'react';
import Header, { Footer } from '@/components/Layout';
import CategoryNavigation, { CategoryGrid } from '@/components/CategoryNavigation';
import { ProductGrid } from '@/components/ProductCard';
import { getEcwidClient, EcwidProduct, isDevelopmentMode, isEcwidConfigured } from '@/lib/ecwid';
import { MockEcwidClient } from '@/lib/mock-data';

export default function Home() {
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
              limit: 20,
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
                limit: 20,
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
                  limit: 20,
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
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-pink-500 to-purple-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Welcome to Aphrodite Toys
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            Discover your desires with our premium collection of intimate wellness products
          </p>
          <div className="bg-yellow-400 text-black px-4 py-2 rounded-lg inline-block text-sm font-semibold">
            🔞 Adults Only - 18+
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <CategoryNavigation 
        selectedCategoryId={selectedCategoryId || undefined}
        onCategorySelect={handleCategorySelect}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!searchQuery && !selectedCategoryId && (
          <>
            {/* Categories Section */}
            <section className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                Shop by Category
              </h2>
              <CategoryGrid onCategorySelect={handleCategorySelect} />
            </section>

            {/* Featured Products Section */}
            <section className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                Featured Products
              </h2>
              <ProductGrid products={products.slice(0, 16)} loading={loading} />
            </section>
          </>
        )}

        {/* Search/Category Results */}
        {(searchQuery || selectedCategoryId) && (
          <section>
            <div className="mb-8">
              {searchQuery ? (
                <h2 className="text-2xl font-bold text-gray-900">
                  Search results for "{searchQuery}"
                  {selectedCategoryId && (
                    <span className="text-lg font-normal text-gray-600 ml-2">
                      in selected category
                    </span>
                  )}
                </h2>
              ) : (
                <h2 className="text-2xl font-bold text-gray-900">
                  Products in Category
                </h2>
              )}
              <p className="text-gray-600 mt-2">
                {loading ? 'Loading...' : `${products.length} products found`}
              </p>
            </div>
            <ProductGrid products={products} loading={loading} />
          </section>
        )}

        {/* Benefits Section */}
        {!searchQuery && !selectedCategoryId && (
          <section className="py-16 bg-white rounded-lg shadow-sm mt-12">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-12">
                Why Choose Aphrodite Toys?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🚚</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Discreet Shipping</h3>
                  <p className="text-gray-600">
                    Your privacy matters. All orders shipped in unmarked packaging.
                  </p>
                </div>
                <div className="text-center">
                  <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">⭐</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Premium Quality</h3>
                  <p className="text-gray-600">
                    Carefully curated products from trusted brands worldwide.
                  </p>
                </div>
                <div className="text-center">
                  <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🔒</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Secure & Safe</h3>
                  <p className="text-gray-600">
                    SSL encrypted checkout and secure payment processing.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
