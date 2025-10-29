'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Header, { Footer } from '@/components/Layout';
import { CheckCircle, Download, Mail, Package } from 'lucide-react';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get('transaction');
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    // In a real application, you would fetch order details from your database
    // using the transaction ID
    if (transactionId) {
      setOrderDetails({
        transactionId,
        orderNumber: `ORD-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        amount: '$99.99', // This would come from your database
        status: 'Confirmed'
      });
    }
  }, [transactionId]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 Payment Successful!
          </h1>
          
          <p className="text-xl text-gray-600 mb-6">
            Thank you for your purchase. Your order has been confirmed.
          </p>
        </div>

        {/* Order Summary */}
        {orderDetails && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Order Number:</dt>
                    <dd className="font-medium">{orderDetails.orderNumber}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Transaction ID:</dt>
                    <dd className="font-medium font-mono text-sm">{orderDetails.transactionId}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Date:</dt>
                    <dd className="font-medium">{orderDetails.date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Status:</dt>
                    <dd className="font-medium text-green-600">{orderDetails.status}</dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-2">Total Paid</h3>
                  <p className="text-2xl font-bold text-green-700">{orderDetails.amount}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">What's Next?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <Mail className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-2">Confirmation Email</h3>
              <p className="text-sm text-gray-600">
                You'll receive an order confirmation email within 5 minutes.
              </p>
            </div>
            
            <div className="text-center p-4">
              <Package className="w-8 h-8 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-2">Processing</h3>
              <p className="text-sm text-gray-600">
                Your order will be processed and shipped within 1-2 business days.
              </p>
            </div>
            
            <div className="text-center p-4">
              <Download className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-2">Tracking Info</h3>
              <p className="text-sm text-gray-600">
                Track your package with the tracking number we'll email you.
              </p>
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-blue-800 mb-3">📦 Shipping Information</h3>
          <ul className="text-sm text-blue-700 space-y-2">
            <li>• <strong>Discreet Packaging:</strong> All orders are shipped in plain, unmarked packages</li>
            <li>• <strong>Billing Discretion:</strong> Your credit card statement will show "APHRODITE TOYS"</li>
            <li>• <strong>Processing Time:</strong> 1-2 business days</li>
            <li>• <strong>Shipping Time:</strong> 3-7 business days depending on location</li>
            <li>• <strong>Tracking:</strong> Full tracking information provided via email</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-x-4">
          <a
            href="/"
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors"
          >
            Continue Shopping
          </a>
          
          <a
            href="/account/orders"
            className="inline-block bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            View Orders
          </a>
        </div>

        {/* Customer Support */}
        <div className="mt-12 text-center">
          <h3 className="font-semibold text-gray-800 mb-2">Need Help?</h3>
          <p className="text-gray-600 mb-4">
            Our customer service team is here to help with any questions.
          </p>
          <div className="space-x-4">
            <a
              href="mailto:support@aphroditetoys.com"
              className="text-pink-600 hover:text-pink-700 font-medium"
            >
              support@aphroditetoys.com
            </a>
            <span className="text-gray-400">|</span>
            <a
              href="tel:+1-555-123-4567"
              className="text-pink-600 hover:text-pink-700 font-medium"
            >
              1-555-123-4567
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}