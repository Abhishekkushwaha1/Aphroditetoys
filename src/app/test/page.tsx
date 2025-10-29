'use client';

import React, { useState } from 'react';

export default function EcwidTestPage() {
  const [testResults, setTestResults] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const STORE_ID = '118440058';
  const PUBLIC_TOKEN = 'public_LJB27pCJ1fnsH9gkyxmugFD3bMyTPdEX';

  const logResult = (message: string) => {
    setTestResults(prev => prev + message + '\n');
    console.log(message);
  };

  const testEcwidAPI = async () => {
    setLoading(true);
    setTestResults('');
    
    logResult('🧪 Testing Ecwid API Connection...');
    logResult(`Store ID: ${STORE_ID}`);
    logResult(`Token: ${PUBLIC_TOKEN.substring(0, 20)}...`);

    // Test 1: Store Profile
    try {
      logResult('\n📊 Test 1: Store Profile');
      const profileUrl = `https://app.ecwid.com/api/v3/${STORE_ID}/profile`;
      logResult(`URL: ${profileUrl}`);
      logResult(`Authorization: Bearer ${PUBLIC_TOKEN.substring(0, 20)}...`);
      
      const profileResponse = await fetch(profileUrl, {
        headers: {
          'Authorization': `Bearer ${PUBLIC_TOKEN}`,
          'Accept': 'application/json',
        }
      });
      logResult(`Profile Response Status: ${profileResponse.status}`);
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        logResult(`✅ Store Profile: ${JSON.stringify(profileData, null, 2)}`);
      } else {
        const errorText = await profileResponse.text();
        logResult(`❌ Profile Error: ${errorText}`);
      }
    } catch (error) {
      logResult(`❌ Profile Request Failed: ${error}`);
    }

    // Test 2: Categories
    try {
      logResult('\n📁 Test 2: Categories');
      const categoriesUrl = `https://app.ecwid.com/api/v3/${STORE_ID}/categories?limit=5`;
      logResult(`URL: ${categoriesUrl}`);
      
      const categoriesResponse = await fetch(categoriesUrl, {
        headers: {
          'Authorization': `Bearer ${PUBLIC_TOKEN}`,
          'Accept': 'application/json',
        }
      });
      logResult(`Categories Response Status: ${categoriesResponse.status}`);
      
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        logResult(`✅ Categories: ${JSON.stringify(categoriesData, null, 2)}`);
      } else {
        const errorText = await categoriesResponse.text();
        logResult(`❌ Categories Error: ${errorText}`);
      }
    } catch (error) {
      logResult(`❌ Categories Request Failed: ${error}`);
    }

    // Test 3: Test with curl command
    logResult('\n🌐 Test 3: Manual Testing');
    logResult('You can test manually with this curl command:');
    logResult(`curl -H "Authorization: Bearer ${PUBLIC_TOKEN}" https://app.ecwid.com/api/v3/${STORE_ID}/profile`);

    logResult('\n🔍 Troubleshooting Tips:');
    logResult('1. Check token permissions in Ecwid Control Panel → Apps → API');
    logResult('2. Ensure "read_catalog" scope is enabled for the token');
    logResult('3. Make sure your store is published and publicly accessible');
    logResult('4. If 403 error persists, the token might not have proper permissions');
    logResult('5. Try creating a new API token with full catalog read permissions');
    logResult('6. FIXED: Now using Bearer authentication in Authorization header');

    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Ecwid API Connection Test</h1>
      
      <div className="mb-4">
        <button 
          onClick={testEcwidAPI}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {loading ? 'Testing...' : 'Run API Test'}
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded-lg">
        <h2 className="font-semibold mb-2">Test Results:</h2>
        <pre className="text-sm whitespace-pre-wrap bg-white p-3 rounded border overflow-auto max-h-96">
          {testResults || 'Click "Run API Test" to start testing...'}
        </pre>
      </div>

      <div className="mt-6 bg-green-50 border border-green-200 p-4 rounded-lg">
        <h3 className="font-semibold text-green-800 mb-2">✅ Authentication Fixed!</h3>
        <p className="text-sm text-green-700 mb-2">
          Updated to use proper Bearer token authentication in Authorization header.
        </p>
        <ol className="list-decimal list-inside text-sm text-green-700 space-y-1">
          <li>Go to your Ecwid Control Panel</li>
          <li>Navigate to Apps → My Apps → API</li>
          <li>Find your API application or create a new one</li>
          <li>Make sure the following scopes are enabled:
            <ul className="list-disc list-inside ml-4 mt-1">
              <li><code>read_catalog</code> - Required for products/categories</li>
              <li><code>read_store_profile</code> - Required for store info</li>
            </ul>
          </li>
          <li>Copy the Public Token and update your .env.local file</li>
          <li>Restart your development server</li>
        </ol>
      </div>
    </div>
  );
}