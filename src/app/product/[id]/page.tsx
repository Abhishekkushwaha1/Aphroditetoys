'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Header, { Footer } from '@/components/Layout';
import { getEcwidClient, EcwidProduct, isDevelopmentMode, isEcwidConfigured, formatPrice, getProductImageUrl } from '@/lib/ecwid';
import { MockEcwidClient } from '@/lib/mock-data';
import WorkingEcwidIntegration, { BuyNowButton } from '@/components/WorkingEcwidIntegration';
import { Heart, Share2, Star, Truck, Shield, RefreshCw } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const productId = parseInt(params.id as string);
  const storeId = process.env.NEXT_PUBLIC_ECWID_STORE_ID || '118440058';
  
  const [product, setProduct] = useState<EcwidProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Get product info from URL params if available
  const productName = searchParams.get('name');
  const productPrice = searchParams.get('price');

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        setError('Invalid product ID');
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        let fetchedProduct: EcwidProduct;
        
        console.log('Fetching product:', productId);
        
        // Try to fetch from real Ecwid API first
        if (isEcwidConfigured()) {
          try {
            const ecwidClient = getEcwidClient();
            fetchedProduct = await ecwidClient.getProduct(productId);
            console.log('Fetched from Ecwid API:', fetchedProduct);
          } catch (apiError) {
            console.error('Ecwid API failed:', apiError);
            
            // If we have URL params, create a basic product object
            if (productName && productPrice) {
              fetchedProduct = {
                id: productId,
                name: decodeURIComponent(productName),
                description: 'Loading full product details...',
                price: parseFloat(productPrice),
                sku: `PROD-${productId}`,
                enabled: true,
                inStock: true,
                categoryIds: [1],
                defaultCategoryId: 1,
                imageUrl: '/placeholder-product.jpg'
              };
            } else {
              throw apiError;
            }
          }
        } else {
          // Use mock data if Ecwid not configured
          const mockClient = new MockEcwidClient();
          try {
            fetchedProduct = await mockClient.getProduct(productId);
          } catch (mockError) {
            // Create a generic product if mock also fails
            fetchedProduct = {
              id: productId,
              name: productName ? decodeURIComponent(productName) : `Product ${productId}`,
              description: 'This is a sample product. Configure your Ecwid store to see real product details.',
              price: productPrice ? parseFloat(productPrice) : 99.99,
              sku: `PROD-${productId}`,
              enabled: true,
              inStock: true,
              categoryIds: [1],
              defaultCategoryId: 1,
              imageUrl: '/placeholder-product.jpg'
            };
          }
        }
        
        setProduct(fetchedProduct);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Unable to load product details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId, productName, productPrice]);

  const retryFetch = () => {
    setError(null);
    setLoading(true);
    // Re-trigger the useEffect
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-300 aspect-square rounded-lg"></div>
              <div className="space-y-4">
                <div className="bg-gray-300 h-8 rounded"></div>
                <div className="bg-gray-300 h-6 rounded w-1/2"></div>
                <div className="bg-gray-300 h-4 rounded w-3/4"></div>
                <div className="bg-gray-300 h-12 rounded"></div>
              </div>
            </div>
          </div>
          <div className="text-center mt-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Loading Error</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="space-x-4">
              <button
                onClick={retryFetch}
                className="bg-pink-600 text-white px-6 py-3 rounded-md hover:bg-pink-700 transition-colors inline-flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
              <a
                href="/"
                className="bg-gray-600 text-white px-6 py-3 rounded-md hover:bg-gray-700 transition-colors inline-block"
              >
                Back to Home
              </a>
            </div>
            
            {/* Direct Ecwid Access */}
            <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Access Product Directly</h3>
              <p className="text-blue-700 mb-4">You can still view and purchase this product on our store:</p>
              <a
                href={`https://${storeId}.ecwid.com/#!/p/${productId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors inline-block"
              >
                View on Store
              </a>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
            <p className="text-gray-600 mb-6">The product you are looking for does not exist.</p>
            <a
              href="/"
              className="bg-pink-600 text-white px-6 py-3 rounded-md hover:bg-pink-700 transition-colors"
            >
              Back to Home
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const imageUrl = getProductImageUrl(product);
  const images = product.galleryImages || [{ id: '1', url: imageUrl }];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><a href="/" className="hover:text-pink-600">Home</a></li>
            <li>›</li>
            <li><a href="/products" className="hover:text-pink-600">Products</a></li>
            <li>›</li>
            <li className="text-gray-900 truncate">{product.name}</li>
          </ol>
        </nav>

        {/* Product Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {imageUrl ? (
                <Image
                  src={images[selectedImage]?.url || imageUrl}
                  alt={product.name}
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📦</div>
                    <p>No image available</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Image Gallery */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, index) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gray-100 rounded-md overflow-hidden border-2 ${
                      selectedImage === index ? 'border-pink-500' : 'border-gray-200'
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={`${product.name} ${index + 1}`}
                      width={120}
                      height={120}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <p className="text-sm text-gray-500 mb-4">SKU: {product.sku}</p>
              
              {/* Rating */}
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
                <span className="ml-2 text-sm text-gray-600">(24 reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-2 mb-4">
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(product.price)}
                </span>
                {product.compareToPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    {formatPrice(product.compareToPrice)}
                  </span>
                )}
              </div>
              
              {/* Stock Status */}
              <div className="mb-6">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  product.inStock 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {product.inStock ? '✅ In Stock' : '❌ Out of Stock'}
                </span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-gray-700">Quantity:</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                disabled={!product.inStock}
              >
                {[...Array(10)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <BuyNowButton
                productId={product.id}
                className="w-full bg-pink-600 text-white py-4 px-6 rounded-lg text-lg font-semibold hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                🛒 Buy Now - {formatPrice(product.price * quantity)}
              </BuyNowButton>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`flex items-center justify-center px-4 py-2 rounded-lg border transition-colors ${
                    isWishlisted
                      ? 'border-red-500 bg-red-50 text-red-600'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 mr-2 ${isWishlisted ? 'fill-current' : ''}`} />
                  {isWishlisted ? 'Saved' : 'Save'}
                </button>
                
                <button
                  onClick={() => navigator.share?.({ title: product.name, url: window.location.href })}
                  className="flex items-center justify-center px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t">
              <div className="text-center">
                <Truck className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">Discreet Shipping</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">Secure Checkout</p>
              </div>
              <div className="text-center">
                <RefreshCw className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="text-xs text-gray-600">30-Day Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Product Description</h2>
              <div className="prose max-w-none text-gray-700">
                <p>{product.description}</p>
                
                {/* Additional Features */}
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Features:</h3>
                  <ul className="space-y-2">
                    <li>• Body-safe, premium materials</li>
                    <li>• Easy to clean and maintain</li>
                    <li>• Discreet packaging and billing</li>
                    <li>• Manufacturer warranty included</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Product Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Product Information</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Stock Status:</dt>
                  <dd className={product.inStock ? 'text-green-600' : 'text-red-600'}>
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </dd>
                </div>
                {product.weight && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Weight:</dt>
                    <dd>{product.weight} lbs</dd>
                  </div>
                )}
                {product.dimensions && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Dimensions:</dt>
                    <dd>
                      {product.dimensions.length}×{product.dimensions.width}×{product.dimensions.height} in
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Why Buy From Us */}
            <div className="bg-green-50 border border-green-200 p-6 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-3">Why Choose Us?</h4>
              <ul className="text-sm text-green-700 space-y-2">
                <li>🚚 Fast, discreet shipping</li>
                <li>🔒 Secure, encrypted checkout</li>
                <li>✅ Body-safe, premium materials</li>
                <li>📞 Friendly customer support</li>
                <li>💳 Multiple payment options</li>
                <li>🔄 Easy returns & exchanges</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Ecwid Integration Section */}
        <div className="mt-12">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-4">Complete Your Purchase</h2>
            <WorkingEcwidIntegration storeId={storeId} productId={product.id} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}