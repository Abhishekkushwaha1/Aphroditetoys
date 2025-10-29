// Test utility to diagnose Ecwid API issues
// Run this in browser console or create a separate test page

export async function testEcwidAPI(): Promise<void> {
  const STORE_ID = '118440058';
  const PUBLIC_TOKEN = 'public_LJB27pCJ1fnsH9gkyxmugFD3bMyTPdEX';
  
  console.log('🧪 Testing Ecwid API Connection...');
  console.log('Store ID:', STORE_ID);
  console.log('Token:', PUBLIC_TOKEN.substring(0, 20) + '...');
  
  // Test 1: Basic store profile (this should work with any public token)
  try {
    console.log('\n📊 Test 1: Store Profile');
    const profileResponse = await fetch(
      `https://app.ecwid.com/api/v3/${STORE_ID}/profile`,
      {
        headers: {
          'Authorization': `Bearer ${PUBLIC_TOKEN}`,
          'Accept': 'application/json',
        }
      }
    );
    console.log('Profile Response Status:', profileResponse.status);
    
    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      console.log('✅ Store Profile:', profileData);
    } else {
      console.log('❌ Profile Error:', await profileResponse.text());
    }
  } catch (error) {
    console.log('❌ Profile Request Failed:', error);
  }
  
  // Test 2: Categories
  try {
    console.log('\n📁 Test 2: Categories');
    const categoriesResponse = await fetch(
      `https://app.ecwid.com/api/v3/${STORE_ID}/categories?limit=5`,
      {
        headers: {
          'Authorization': `Bearer ${PUBLIC_TOKEN}`,
          'Accept': 'application/json',
        }
      }
    );
    console.log('Categories Response Status:', categoriesResponse.status);
    
    if (categoriesResponse.ok) {
      const categoriesData = await categoriesResponse.json();
      console.log('✅ Categories:', categoriesData);
    } else {
      const errorText = await categoriesResponse.text();
      console.log('❌ Categories Error:', errorText);
      
      // Try to parse error details
      try {
        const errorJson = JSON.parse(errorText);
        console.log('Error Details:', errorJson);
      } catch (e) {
        console.log('Raw Error:', errorText);
      }
    }
  } catch (error) {
    console.log('❌ Categories Request Failed:', error);
  }
  
  // Test 3: Products
  try {
    console.log('\n🛍️ Test 3: Products');
    const productsResponse = await fetch(
      `https://app.ecwid.com/api/v3/${STORE_ID}/products?limit=5`,
      {
        headers: {
          'Authorization': `Bearer ${PUBLIC_TOKEN}`,
          'Accept': 'application/json',
        }
      }
    );
    console.log('Products Response Status:', productsResponse.status);
    
    if (productsResponse.ok) {
      const productsData = await productsResponse.json();
      console.log('✅ Products:', productsData);
    } else {
      const errorText = await productsResponse.text();
      console.log('❌ Products Error:', errorText);
    }
  } catch (error) {
    console.log('❌ Products Request Failed:', error);
  }
  
  console.log('\n🔍 Troubleshooting Tips:');
  console.log('1. Check token permissions in Ecwid Control Panel → Apps → API');
  console.log('2. Ensure "read_catalog" scope is enabled');
  console.log('3. Make sure you are using Bearer authentication in headers');
  console.log('4. Check if store is public and published');
  console.log('5. Test with curl: curl -H "Authorization: Bearer ' + PUBLIC_TOKEN + '" https://app.ecwid.com/api/v3/' + STORE_ID + '/profile');
}

// Auto-run test
if (typeof window !== 'undefined') {
  console.log('🧪 Ecwid API Test Utility Loaded');
  console.log('Run testEcwidAPI() to diagnose connection issues');
}

// For browser console testing, run: testEcwidAPI()