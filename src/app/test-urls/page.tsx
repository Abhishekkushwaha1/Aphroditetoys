'use client';

import React, { useState } from 'react';

export default function EcwidURLTestPage() {
  const [testResults, setTestResults] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const STORE_ID = '118440058';
  const SAMPLE_PRODUCT_ID = '769013277';

  const logResult = (message: string) => {
    setTestResults(prev => prev + message + '\n');
    console.log(message);
  };

  const testEcwidURLs = async () => {
    setLoading(true);
    setTestResults('');
    
    logResult('🧪 Testing Ecwid Storefront URL Patterns...\n');

    // Different URL patterns to test
    const urlPatterns = [
      `https://store.ecwid.com/#!/${STORE_ID}`,
      `https://store.ecwid.com/${STORE_ID}`,
      `https://app.ecwid.com/storefront/${STORE_ID}`,
      `https://${STORE_ID}.ecwid.com`,
      `https://my.ecwid.com/store/${STORE_ID}`,
      // Product-specific URLs
      `https://store.ecwid.com/#!/${STORE_ID}/p/${SAMPLE_PRODUCT_ID}`,
      `https://store.ecwid.com/${STORE_ID}/p/${SAMPLE_PRODUCT_ID}`,
      `https://app.ecwid.com/storefront/${STORE_ID}/p/${SAMPLE_PRODUCT_ID}`,
      `https://${STORE_ID}.ecwid.com/p/${SAMPLE_PRODUCT_ID}`,
    ];

    for (const url of urlPatterns) {
      try {
        logResult(`\n🔗 Testing: ${url}`);
        
        // Test with fetch (will likely be blocked by CORS, but we'll see the response)
        const response = await fetch(url, { 
          method: 'HEAD',
          mode: 'no-cors'
        });
        
        logResult(`   Status: ${response.status || 'CORS blocked (expected)'}`);
        logResult(`   Type: ${response.type}`);
        
      } catch (error) {
        logResult(`   Error: ${error}`);
      }
    }

    logResult('\n🌐 Manual Testing Required:');
    logResult('Please manually test these URLs in a new browser tab:');
    
    urlPatterns.forEach(url => {
      logResult(`• ${url}`);
    });

    logResult('\n💡 Alternative Approach - Ecwid Widget Integration:');
    logResult('We can embed Ecwid widgets directly using their JavaScript API');
    logResult('This provides the full buying experience within your site');

    setLoading(false);
  };

  const openTestUrls = () => {
    const testUrls = [
      `https://store.ecwid.com/#!/${STORE_ID}`,
      `https://${STORE_ID}.ecwid.com`,
      `https://app.ecwid.com/storefront/${STORE_ID}`,
    ];

    testUrls.forEach((url, index) => {
      setTimeout(() => {
        window.open(url, `_blank_${index}`);
      }, index * 1000); // Stagger opening by 1 second
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Ecwid Storefront URL Tester</h1>
      
      <div className="mb-4 space-x-4">
        <button 
          onClick={testEcwidURLs}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {loading ? 'Testing URLs...' : 'Test Ecwid URLs'}
        </button>
        
        <button 
          onClick={openTestUrls}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Open Test URLs in New Tabs
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <h2 className="font-semibold mb-2">Test Results:</h2>
        <pre className="text-sm whitespace-pre-wrap bg-white p-3 rounded border overflow-auto max-h-96">
          {testResults || 'Click "Test Ecwid URLs" to start testing...'}
        </pre>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">Finding Your Correct Ecwid Store URL:</h3>
        <ol className="list-decimal list-inside text-sm text-blue-700 space-y-2">
          <li>Go to your Ecwid Control Panel</li>
          <li>Navigate to "Settings" → "General" → "Store Profile"</li>
          <li>Look for "Instant Site URL" or "Store URL"</li>
          <li>This is your public storefront URL</li>
          <li>Or try the manual URLs opened by the button above</li>
        </ol>
        
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <h4 className="font-semibold text-yellow-800 mb-1">Common Ecwid Store URL Patterns:</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• <code>https://yourstorename.ecwid.com</code></li>
            <li>• <code>https://store.ecwid.com/#!/{STORE_ID}</code></li>
            <li>• <code>https://app.ecwid.com/storefront/{STORE_ID}</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}