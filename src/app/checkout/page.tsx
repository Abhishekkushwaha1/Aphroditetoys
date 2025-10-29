'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Header, { Footer } from '@/components/Layout';
import AuthorizeNetPayment from '@/components/AuthorizeNetPayment';
import { getEcwidClient, EcwidProduct, formatPrice, getProductImageUrl } from '@/lib/ecwid';
import { MockEcwidClient } from '@/lib/mock-data';
import Image from 'next/image';
import { ShoppingCart, CreditCard, Lock, Truck } from 'lucide-react';

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('product');
  const quantity = parseInt(searchParams.get('quantity') || '1');
  
  const [product, setProduct] = useState<EcwidProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handlePaymentSuccess = (transactionId: string) => {
    window.location.href = `/checkout/success?transaction_id=${transactionId}&amount=${product?.price || 0}`;
  };

  const handlePaymentError = (error: string) => {
    setPaymentError(error);
    console.error('Payment error:', error);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        setError('No product selected');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        let fetchedProduct: EcwidProduct;
        
        try {
          const ecwidClient = getEcwidClient();
          fetchedProduct = await ecwidClient.getProduct(parseInt(productId));
        } catch (apiError) {
          console.error('Ecwid API failed, using mock data:', apiError);
          const mockClient = new MockEcwidClient();
          try {
            fetchedProduct = await mockClient.getProduct(parseInt(productId));
          } catch (mockError) {
            // Create fallback product if both API and mock fail
            fetchedProduct = {
              id: parseInt(productId),
              name: `Product ${productId}`,
              description: 'Product details unavailable. Please contact support.',
              price: 99.99,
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
        setError('Unable to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="bg-gray-300 h-8 rounded mb-6"></div>
            <div className="bg-white rounded-lg p-6">
              <div className="bg-gray-300 h-6 rounded mb-4"></div>
              <div className="bg-gray-300 h-32 rounded"></div>
            </div>
          </div>
          <div className="text-center mt-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading checkout...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-500 text-6xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Checkout Error</h1>
            <p className="text-gray-600 mb-6">{error}</p>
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

  const totalAmount = product.price * quantity;
  const imageUrl = getProductImageUrl(product);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Secure Checkout</h1>
          <p className="text-gray-600">Complete your purchase safely and securely</p>
        </div>

        {/* Checkout Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-pink-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                1
              </div>
              <span className="ml-2 text-sm font-medium text-pink-600">Cart Review</span>
            </div>
            <div className="w-8 h-0.5 bg-pink-600"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-pink-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-pink-600">Payment</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-300"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-gray-600">Confirmation</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <ShoppingCart className="w-5 h-5 mr-2" />
                Order Summary
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4 pb-4 border-b">
                  {imageUrl && (
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={imageUrl}
                        alt={product.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-600">Quantity: {quantity}</span>
                      <span className="font-semibold">{formatPrice(product.price)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping:</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax:</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-pink-600">{formatPrice(totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Secure Shopping</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <Lock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">SSL Encrypted</p>
                </div>
                <div>
                  <CreditCard className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">Secure Payment</p>
                </div>
                <div>
                  <Truck className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-600">Discreet Shipping</p>
                </div>
              </div>
            </div>

            {/* Money Back Guarantee */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-2">🛡️ 30-Day Money Back Guarantee</h4>
              <p className="text-sm text-green-700">
                Not satisfied? Return your purchase within 30 days for a full refund.
              </p>
            </div>
          </div>

          {/* Payment Form */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Payment Information
              </h2>
              
              {paymentError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-red-800 mb-2">Payment Error</h4>
                  <p className="text-red-700 text-sm">{paymentError}</p>
                  <button
                    onClick={() => setPaymentError(null)}
                    className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Try Again
                  </button>
                </div>
              )}
              
              <AuthorizeNetPayment
                productId={product.id}
                productName={product.name}
                amount={totalAmount}
                quantity={quantity}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            </div>

            {/* Payment Security Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">🔒 Payment Security</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• PCI DSS Level 1 compliant processing</li>
                <li>• 256-bit SSL encryption</li>
                <li>• Your payment info is never stored</li>
                <li>• Powered by Authorize.Net</li>
              </ul>
            </div>

            {/* Alternative Checkout Option */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Alternative Checkout</h4>
              <p className="text-sm text-blue-700 mb-3">
                Having trouble with payment? You can also checkout directly through our store.
              </p>
              <a
                href={`https://118440058.ecwid.com/#!/p/${product.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm inline-block"
              >
                Checkout on Store
              </a>
            </div>

            {/* Customer Support */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-2">📞 Need Help?</h4>
              <p className="text-sm text-gray-700 mb-2">
                Our customer support team is here to help with your order.
              </p>
              <div className="text-sm">
                <p>Email: <a href="mailto:support@aphroditetoys.com" className="text-pink-600 hover:text-pink-700">support@aphroditetoys.com</a></p>
                <p>Phone: <a href="tel:+1-555-123-4567" className="text-pink-600 hover:text-pink-700">1-555-123-4567</a></p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}