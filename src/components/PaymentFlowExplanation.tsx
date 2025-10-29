'use client';

import React from 'react';
import { CreditCard, Shield, CheckCircle, ArrowRight } from 'lucide-react';

export default function PaymentFlowExplanation() {
  const paymentSteps = [
    {
      step: 1,
      title: "Product Selection",
      description: "Customer browses products on your Next.js site",
      location: "Your Website",
      icon: "🛍️",
      color: "bg-blue-500"
    },
    {
      step: 2,
      title: "Add to Cart / Buy Now",
      description: "Customer clicks Buy Now or Add to Cart",
      location: "Your Website",
      icon: "🛒",
      color: "bg-green-500"
    },
    {
      step: 3,
      title: "Redirect to Ecwid",
      description: "Customer is redirected to Ecwid storefront",
      location: "Ecwid Platform",
      icon: "🔄",
      color: "bg-purple-500"
    },
    {
      step: 4,
      title: "Secure Checkout",
      description: "Customer enters shipping and billing details",
      location: "Ecwid Platform",
      icon: "📋",
      color: "bg-orange-500"
    },
    {
      step: 5,
      title: "Payment Processing",
      description: "Payment processed via Lightspeed or Stripe",
      location: "Payment Gateway",
      icon: "💳",
      color: "bg-red-500"
    },
    {
      step: 6,
      title: "Order Confirmation",
      description: "Customer receives confirmation & receipt",
      location: "Ecwid Platform",
      icon: "✅",
      color: "bg-green-600"
    }
  ];

  const paymentMethods = [
    {
      name: "Lightspeed Payments",
      description: "All-in-one payment solution with competitive rates",
      features: [
        "2.9% + $0.30 per transaction",
        "Apple Pay and Google Pay support",
        "PCI compliance included",
        "Advanced fraud protection",
        "One-click checkout"
      ],
      status: "Enabled",
      icon: "⚡"
    },
    {
      name: "Stripe",
      description: "Powerful payment processor with global reach",
      features: [
        "2.9% + $0.30 per online transaction",
        "Credit and debit cards",
        "Apple Pay and Google Pay",
        "International payments",
        "Advanced analytics"
      ],
      status: "Available",
      icon: "💰"
    },
    {
      name: "Manual Payments",
      description: "Pay by cash or manual payment settings",
      features: [
        "Bank transfers",
        "Cash on delivery",
        "Check payments",
        "Custom payment instructions"
      ],
      status: "Configured",
      icon: "💵"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          💳 Payment Processing Flow
        </h1>
        <p className="text-xl text-gray-600">
          Understanding how payments work in your Ecwid + Next.js integration
        </p>
      </div>

      {/* Payment Flow Steps */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
          <ArrowRight className="text-blue-500" />
          Complete Payment Journey
        </h2>
        
        <div className="grid gap-4">
          {paymentSteps.map((step, index) => (
            <div key={step.step} className="relative">
              <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${step.color} rounded-full flex items-center justify-center text-white font-bold text-lg`}>
                  {step.step}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{step.icon}</span>
                    <h3 className="font-semibold text-lg">{step.title}</h3>
                  </div>
                  <p className="text-gray-600 mb-1">{step.description}</p>
                  <span className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-700">
                    📍 {step.location}
                  </span>
                </div>
              </div>
              
              {index < paymentSteps.length - 1 && (
                <div className="flex justify-center my-2">
                  <ArrowRight className="text-gray-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
          <CreditCard className="text-green-500" />
          Available Payment Methods
        </h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          {paymentMethods.map((method) => (
            <div key={method.name} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{method.icon}</span>
                <h3 className="font-semibold text-lg">{method.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  method.status === 'Enabled' ? 'bg-green-100 text-green-800' :
                  method.status === 'Available' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {method.status}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-3">{method.description}</p>
              <ul className="space-y-1">
                {method.features.map((feature, idx) => (
                  <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Security & Compliance */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">🔒 Security & Compliance</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold mb-2">PCI DSS Compliant</h3>
              <p className="text-sm opacity-90">
                All payment data is handled securely according to industry standards
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">SSL Encryption</h3>
              <p className="text-sm opacity-90">
                256-bit encryption protects all sensitive customer data
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Fraud Protection</h3>
              <p className="text-sm opacity-90">
                Advanced algorithms detect and prevent fraudulent transactions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Implementation */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4">🔧 Technical Implementation</h2>
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
            <h3 className="font-semibold text-blue-800 mb-2">Your Next.js Frontend</h3>
            <p className="text-gray-700 text-sm">
              Handles product display, category filtering, and user interface. 
              When customers click "Buy Now", they're redirected to Ecwid's secure checkout.
            </p>
            <code className="block mt-2 bg-gray-100 p-2 rounded text-xs">
              Customer clicks "Buy Now" → Redirect to Ecwid storefront
            </code>
          </div>
          
          <div className="bg-white p-4 rounded-lg border-l-4 border-green-500">
            <h3 className="font-semibold text-green-800 mb-2">Ecwid Platform</h3>
            <p className="text-gray-700 text-sm">
              Manages the entire checkout process, inventory, order management, 
              and payment processing through your configured payment gateways.
            </p>
            <code className="block mt-2 bg-gray-100 p-2 rounded text-xs">
              Ecwid handles: Cart → Checkout → Payment → Order Confirmation
            </code>
          </div>
          
          <div className="bg-white p-4 rounded-lg border-l-4 border-purple-500">
            <h3 className="font-semibold text-purple-800 mb-2">Payment Gateways</h3>
            <p className="text-gray-700 text-sm">
              Lightspeed Payments and Stripe process the actual credit card transactions, 
              handle fraud detection, and ensure PCI compliance.
            </p>
            <code className="block mt-2 bg-gray-100 p-2 rounded text-xs">
              Payment Gateway processes: Card Details → Bank Authorization → Funds Transfer
            </code>
          </div>
        </div>
      </div>

      {/* Key Points */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-3">
          🔑 Key Points About Payment Processing
        </h3>
        <ul className="space-y-2 text-sm text-yellow-700">
          <li>• <strong>No payment data</strong> passes through your Next.js application</li>
          <li>• <strong>Ecwid handles</strong> all sensitive payment information securely</li>
          <li>• <strong>Your configured gateways</strong> (Lightspeed/Stripe) process actual transactions</li>
          <li>• <strong>You receive</strong> order notifications and can manage orders in Ecwid dashboard</li>
          <li>• <strong>Customers get</strong> receipts and order confirmations from Ecwid</li>
          <li>• <strong>Funds are deposited</strong> directly to your merchant account via the payment gateway</li>
        </ul>
      </div>
    </div>
  );
}