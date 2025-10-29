'use client';

import React, { useState, useEffect } from 'react';
import Header, { Footer } from '@/components/Layout';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function DebugAuthorizePage() {
  const [credentialsStatus, setCredentialsStatus] = useState<{
    loading: boolean;
    valid: boolean | null;
    error?: string;
    environment?: string;
    apiLoginId?: string;
  }>({
    loading: true,
    valid: null
  });

  const [customTest, setCustomTest] = useState({
    apiLoginId: '',
    transactionKey: '',
    environment: 'sandbox',
    testing: false,
    result: null as any
  });

  const testCurrentCredentials = async () => {
    setCredentialsStatus({ loading: true, valid: null });
    
    try {
      const response = await fetch('/api/payment/test-credentials');
      const result = await response.json();
      
      setCredentialsStatus({
        loading: false,
        valid: result.success,
        error: result.error,
        environment: result.environment,
        apiLoginId: result.apiLoginId
      });
    } catch (error) {
      setCredentialsStatus({
        loading: false,
        valid: false,
        error: 'Failed to test credentials'
      });
    }
  };

  const testCustomCredentials = async () => {
    setCustomTest(prev => ({ ...prev, testing: true, result: null }));
    
    try {
      const response = await fetch('/api/payment/test-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiLoginId: customTest.apiLoginId,
          transactionKey: customTest.transactionKey,
          environment: customTest.environment
        })
      });
      
      const result = await response.json();
      setCustomTest(prev => ({ ...prev, testing: false, result }));
    } catch (error) {
      setCustomTest(prev => ({ 
        ...prev, 
        testing: false, 
        result: { success: false, error: 'Network error' }
      }));
    }
  };

  useEffect(() => {
    testCurrentCredentials();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🔧 Authorize.Net Debug</h1>
          <p className="text-gray-600">
            Debug and test your Authorize.Net credentials and configuration
          </p>
        </div>

        {/* Current Credentials Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Current Credentials Status</h2>
            <button
              onClick={testCurrentCredentials}
              disabled={credentialsStatus.loading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              <RefreshCw className={`w-4 h-4 ${credentialsStatus.loading ? 'animate-spin' : ''}`} />
              <span>Retest</span>
            </button>
          </div>

          {credentialsStatus.loading ? (
            <div className="flex items-center space-x-2 text-gray-600">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Testing credentials...</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`flex items-center space-x-2 p-4 rounded-lg ${
                credentialsStatus.valid 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                {credentialsStatus.valid ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
                <div>
                  <p className={`font-semibold ${
                    credentialsStatus.valid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {credentialsStatus.valid ? 'Credentials Valid' : 'Credentials Invalid'}
                  </p>
                  {credentialsStatus.error && (
                    <p className="text-red-700 text-sm mt-1">{credentialsStatus.error}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Environment:</strong> {credentialsStatus.environment || 'Unknown'}
                </div>
                <div>
                  <strong>API Login ID:</strong> {credentialsStatus.apiLoginId || 'Not set'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Code 13 Help */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-1" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-2">
                Error Code 13: "The merchant login ID or password is invalid or the account is inactive"
              </h3>
              <div className="text-yellow-700 space-y-2">
                <p><strong>Common Causes:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Using production credentials with sandbox endpoint (or vice versa)</li>
                  <li>Incorrect API Login ID or Transaction Key</li>
                  <li>Account is inactive or suspended</li>
                  <li>Credentials are not properly URL encoded</li>
                  <li>API Login ID format is incorrect</li>
                </ul>
                <p className="mt-3"><strong>Solutions:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Verify credentials match the environment (sandbox vs production)</li>
                  <li>Check Authorize.Net merchant interface for active account status</li>
                  <li>Ensure API Login ID and Transaction Key are copied correctly</li>
                  <li>Try testing with sandbox credentials first</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Custom Credentials Test */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Custom Credentials</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  API Login ID
                </label>
                <input
                  type="text"
                  value={customTest.apiLoginId}
                  onChange={(e) => setCustomTest(prev => ({ ...prev, apiLoginId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter API Login ID"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Key
                </label>
                <input
                  type="password"
                  value={customTest.transactionKey}
                  onChange={(e) => setCustomTest(prev => ({ ...prev, transactionKey: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Transaction Key"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Environment
              </label>
              <select
                value={customTest.environment}
                onChange={(e) => setCustomTest(prev => ({ ...prev, environment: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="sandbox">Sandbox</option>
                <option value="production">Production</option>
              </select>
            </div>

            <button
              onClick={testCustomCredentials}
              disabled={customTest.testing || !customTest.apiLoginId || !customTest.transactionKey}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {customTest.testing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  Testing...
                </>
              ) : (
                'Test Credentials'
              )}
            </button>

            {customTest.result && (
              <div className={`p-4 rounded-lg border ${
                customTest.result.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center space-x-2">
                  {customTest.result.success ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span className={`font-semibold ${
                    customTest.result.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {customTest.result.message}
                  </span>
                </div>
                {customTest.result.error && (
                  <p className="text-red-700 text-sm mt-2">{customTest.result.error}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <a
            href="/test-checkout"
            className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-700 transition-colors mr-4"
          >
            ← Back to Test Checkout
          </a>
          <a
            href="/"
            className="inline-block bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}