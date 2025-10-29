'use client';

import React, { useState } from 'react';
import Header, { Footer } from '@/components/Layout';

export default function TestFieldLengthsPage() {
  const [testResults, setTestResults] = useState<any>(null);
  const [testing, setTesting] = useState(false);

  const testFieldLengths = () => {
    setTesting(true);
    
    const timestamp = Math.floor(Date.now() / 1000);
    const productId = 769013277;
    const productName = "SPANISH FLY LIQUID-STRAWBERRY - #0606-8";
    
    // Test the field generation logic
    const shortRefId = `REF${timestamp.toString().slice(-8)}`;
    const description = `Purchase: ${productName}`.substring(0, 255);
    const invoiceNumber = `INV${productId}${timestamp.toString().slice(-6)}`.substring(0, 20);
    
    const results = {
      refId: {
        value: shortRefId,
        length: shortRefId.length,
        maxLength: 20,
        valid: shortRefId.length <= 20
      },
      invoiceNumber: {
        value: invoiceNumber,
        length: invoiceNumber.length,
        maxLength: 20,
        valid: invoiceNumber.length <= 20
      },
      description: {
        value: description,
        length: description.length,
        maxLength: 255,
        valid: description.length <= 255
      },
      timestamp: timestamp,
      originalProductName: productName
    };
    
    setTestResults(results);
    setTesting(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🧪 Test Field Lengths</h1>
          <p className="text-gray-600">
            Test Authorize.Net API field length validation
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Field Length Validation</h2>
            <button
              onClick={testFieldLengths}
              disabled={testing}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {testing ? 'Testing...' : 'Test Field Lengths'}
            </button>
          </div>

          {testResults && (
            <div className="space-y-4">
              {Object.entries(testResults).filter(([key]) => key !== 'timestamp' && key !== 'originalProductName').map(([fieldName, data]: [string, any]) => (
                <div key={fieldName} className={`p-4 rounded-lg border ${
                  data.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold capitalize">{fieldName}</h3>
                    <span className={`px-2 py-1 rounded text-sm ${
                      data.valid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {data.length}/{data.maxLength} chars
                    </span>
                  </div>
                  <div className="text-sm text-gray-700 font-mono bg-gray-100 p-2 rounded">
                    {data.value}
                  </div>
                  {!data.valid && (
                    <div className="text-red-600 text-sm mt-2">
                      ⚠️ Exceeds maximum length of {data.maxLength} characters
                    </div>
                  )}
                </div>
              ))}
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">Test Details</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p><strong>Timestamp:</strong> {testResults.timestamp}</p>
                  <p><strong>Original Product Name:</strong> {testResults.originalProductName}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-yellow-800 mb-2">🔧 Fixed Field Length Issues</h3>
          <div className="text-yellow-700 space-y-2">
            <p><strong>Problem:</strong> RefId was too long (REF-769013277-1761391305 = 25 chars)</p>
            <p><strong>Solution:</strong> Shortened to REF + last 8 digits of timestamp (≤11 chars)</p>
            <p><strong>Invoice:</strong> Shortened to INV + productId + last 6 digits (≤20 chars)</p>
            <p><strong>Description:</strong> Truncated to 255 characters maximum</p>
          </div>
        </div>

        <div className="text-center">
          <a
            href="/test-checkout"
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors mr-4"
          >
            ← Test Checkout
          </a>
          <a
            href="/debug-authorize"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Debug Authorize.Net
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}