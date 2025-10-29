'use client';

import React, { useState, useEffect } from 'react';
import { formatPrice } from '@/lib/ecwid';
import { CreditCard, Lock, ShoppingCart } from 'lucide-react';

interface AuthorizeNetPaymentProps {
  productId: number;
  productName: string;
  amount: number;
  quantity?: number;
  onSuccess?: (transactionId: string) => void;
  onError?: (error: string) => void;
  className?: string;
}

interface PaymentFormData {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export default function AuthorizeNetPayment({ 
  productId,
  productName,
  amount,
  quantity = 1, 
  onSuccess, 
  onError,
  className = '' 
}: AuthorizeNetPaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [paymentForm, setPaymentForm] = useState<any>(null);
  const [customerData, setCustomerData] = useState<PaymentFormData>({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US'
  });

  const totalAmount = amount;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCustomerData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const createPaymentForm = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: productId,
          productName: productName,
          amount: totalAmount,
          customerInfo: {
            email: customerData.email,
            name: `${customerData.firstName} ${customerData.lastName}`,
            billingAddress: {
              firstName: customerData.firstName,
              lastName: customerData.lastName,
              address: customerData.address,
              city: customerData.city,
              state: customerData.state,
              zip: customerData.zip,
              country: customerData.country
            }
          }
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setPaymentForm(result.paymentForm);
      } else {
        let errorMessage = result.error || 'Failed to create payment form';
        
        // Provide user-friendly error messages for common issues
        if (errorMessage.includes('refId') && errorMessage.includes('MaxLength')) {
          errorMessage = 'Payment reference ID is too long. Please try again.';
        } else if (errorMessage.includes('invalid') && errorMessage.includes('merchant')) {
          errorMessage = 'Payment gateway configuration error. Please contact support.';
        } else if (errorMessage.includes('AnetApi')) {
          errorMessage = 'Payment system validation error. Please try again or contact support.';
        }
        
        onError?.(errorMessage);
      }
    } catch (error) {
      console.error('Payment form creation error:', error);
      onError?.('Failed to initialize payment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'address', 'city', 'state', 'zip'];
    const missingFields = requiredFields.filter(field => !customerData[field as keyof PaymentFormData]);
    
    if (missingFields.length > 0) {
      onError?.(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    await createPaymentForm();
  };

  // Auto-submit form to Authorize.Net when paymentForm is ready
  useEffect(() => {
    if (paymentForm && paymentForm.hostedPaymentUrl) {
      setIsRedirecting(true);
      // Small delay to show the redirecting message
      setTimeout(() => {
        window.location.href = paymentForm.hostedPaymentUrl;
      }, 1000);
    }
  }, [paymentForm]);

  if (isRedirecting) {
    return (
      <div className={`authorize-net-payment ${className}`}>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Redirecting to Secure Payment</h2>
            <p className="text-gray-600">
              Please wait while we redirect you to Authorize.Net for secure payment processing...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`authorize-net-payment ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Payment Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-green-600 mr-2" />
            <h2 className="text-2xl font-bold text-gray-900">Secure Checkout</h2>
          </div>
          <p className="text-gray-600">Powered by Authorize.Net - PCI DSS Compliant</p>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Order Summary
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">{productName}</span>
              <span className="font-medium">{formatPrice(amount / quantity)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quantity</span>
              <span className="font-medium">{quantity}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-pink-600">{formatPrice(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Customer Information Form */}
        <form onSubmit={handleSubmitPayment} className="space-y-4">
          <h3 className="font-semibold text-gray-800 mb-4">Billing Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                name="firstName"
                value={customerData.firstName}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                name="lastName"
                value={customerData.lastName}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={customerData.email}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address *
            </label>
            <input
              type="text"
              name="address"
              value={customerData.address}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={customerData.city}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State *
              </label>
              <input
                type="text"
                name="state"
                value={customerData.state}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ZIP Code *
              </label>
              <input
                type="text"
                name="zip"
                value={customerData.zip}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country *
            </label>
            <select
              name="country"
              value={customerData.country}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="US">United States</option>
              <option value="CA">Canada</option>
              <option value="GB">United Kingdom</option>
              {/* Add more countries as needed */}
            </select>
          </div>

          {/* Submit Button */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-pink-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              ) : (
                <CreditCard className="w-5 h-5 mr-2" />
              )}
              {isLoading ? 'Processing...' : `Pay ${formatPrice(totalAmount)}`}
            </button>
          </div>
        </form>

        {/* Security Notice */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <div className="flex items-center justify-center mb-2">
            <Lock className="w-4 h-4 mr-1" />
            <span>Your payment information is secure and encrypted</span>
          </div>
          <p>We accept all major credit cards • PCI DSS Compliant • SSL Secured</p>
        </div>
      </div>
    </div>
  );
}