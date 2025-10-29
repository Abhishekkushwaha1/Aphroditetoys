'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import Header, { Footer } from '@/components/Layout';
import { XCircle, RefreshCw, CreditCard, HelpCircle } from 'lucide-react';

export default function PaymentFailedPage() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');
  const cancelled = searchParams.get('cancelled');

  const getErrorMessage = () => {
    if (cancelled === 'true') {
      return 'Payment was cancelled by user';
    }
    
    switch (reason) {
      case 'processing_error':
        return 'There was an error processing your payment. Please try again.';
      case 'card_declined':
        return 'Your card was declined. Please check your card details and try again.';
      case 'insufficient_funds':
        return 'Insufficient funds. Please use a different payment method.';
      case 'invalid_card':
        return 'Invalid card information. Please check your card details.';
      default:
        return reason || 'Payment failed. Please try again or contact support.';
    }
  };

  const getErrorTitle = () => {
    if (cancelled === 'true') {
      return 'Payment Cancelled';
    }
    return 'Payment Failed';
  };

  const getErrorIcon = () => {
    if (cancelled === 'true') {
      return '⏸️';
    }
    return '❌';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {getErrorIcon()} {getErrorTitle()}
          </h1>
          
          <p className="text-xl text-gray-600 mb-6">
            {getErrorMessage()}
          </p>
        </div>

        {/* Error Details */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">What Happened?</h2>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-medium">{getErrorMessage()}</p>
            {reason && (
              <p className="text-red-600 text-sm mt-2">Error Code: {reason}</p>
            )}
          </div>

          {!cancelled && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">Common Solutions:</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Check that your card information is correct (number, expiry, CVV)
                </li>
                <li className="flex items-start">
                  <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Ensure your billing address matches your card's billing address
                </li>
                <li className="flex items-start">
                  <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Verify that you have sufficient funds available
                </li>
                <li className="flex items-start">
                  <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Contact your bank if the card continues to be declined
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Alternative Payment Methods */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Try Again</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4 hover:border-pink-500 transition-colors">
              <div className="flex items-center mb-3">
                <CreditCard className="w-6 h-6 text-pink-600 mr-2" />
                <h3 className="font-semibold text-gray-800">Retry Payment</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Try your payment again with the same or different card.
              </p>
              <button
                onClick={() => window.history.back()}
                className="w-full bg-pink-600 text-white py-2 px-4 rounded-md hover:bg-pink-700 transition-colors"
              >
                Try Again
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
              <div className="flex items-center mb-3">
                <RefreshCw className="w-6 h-6 text-blue-600 mr-2" />
                <h3 className="font-semibold text-gray-800">Different Method</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Use a different payment method or contact us for assistance.
              </p>
              <a
                href="/checkout"
                className="block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center"
              >
                Try Different Method
              </a>
            </div>
          </div>
        </div>

        {/* Alternative Options */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
            <HelpCircle className="w-5 h-5 mr-2" />
            Alternative Options
          </h3>
          <div className="space-y-2 text-blue-700">
            <p>• <strong>PayPal:</strong> Use PayPal for secure payments without entering card details</p>
            <p>• <strong>Bank Transfer:</strong> Contact us for bank transfer instructions</p>
            <p>• <strong>Phone Order:</strong> Call us to place your order over the phone</p>
            <p>• <strong>Store Credit:</strong> We accept store credit and gift cards</p>
          </div>
        </div>

        {/* Customer Support */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Need Help?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Contact Support</h3>
              <p className="text-gray-600 mb-4">
                Our team is available to help resolve payment issues.
              </p>
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Email:</strong> 
                  <a href="mailto:support@aphroditetoys.com" className="text-pink-600 hover:text-pink-700 ml-1">
                    support@aphroditetoys.com
                  </a>
                </p>
                <p className="text-sm">
                  <strong>Phone:</strong> 
                  <a href="tel:+1-555-123-4567" className="text-pink-600 hover:text-pink-700 ml-1">
                    1-555-123-4567
                  </a>
                </p>
                <p className="text-sm text-gray-500">
                  Available Monday-Friday, 9 AM - 6 PM EST
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Live Chat</h3>
              <p className="text-gray-600 mb-4">
                Get instant help from our support team.
              </p>
              <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
                Start Live Chat
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-x-4">
          <button
            onClick={() => window.history.back()}
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors"
          >
            Try Payment Again
          </button>
          
          <a
            href="/"
            className="inline-block bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            Continue Shopping
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}