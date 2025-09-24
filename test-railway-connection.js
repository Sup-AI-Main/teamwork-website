// Railway Backend Connection Test Script
// Run this in browser console or as a standalone script

// Test configuration matching the frontend setup
const TEST_CONFIG = {
  FALLBACK_URLS: [
    'https://aitoolkithub-backend-production.up.railway.app',
    'https://aitoolkithub-backend.railway.internal:8080',
    'http://localhost:8080'
  ],
  TIMEOUT: 10000
};

// Test endpoints to verify
const TEST_ENDPOINTS = [
  '/actuator/health',
  '/api/auth/me',
  '/api/credits/balance'
];

// Connection test function with fallback logic
async function testConnection(endpoint) {
  console.log(`\n🧪 Testing endpoint: ${endpoint}`);
  
  for (let i = 0; i < TEST_CONFIG.FALLBACK_URLS.length; i++) {
    const baseUrl = TEST_CONFIG.FALLBACK_URLS[i];
    const fullUrl = baseUrl + endpoint;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TEST_CONFIG.TIMEOUT);
    
    try {
      console.log(`  📡 Trying: ${fullUrl}`);
      
      const response = await fetch(fullUrl, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log(`  ✅ SUCCESS: ${fullUrl} (Status: ${response.status})`);
        return { success: true, url: fullUrl, status: response.status };
      } else if (response.status === 401 || response.status === 403) {
        console.log(`  🔐 AUTH REQUIRED: ${fullUrl} (Status: ${response.status}) - Backend is running`);
        return { success: true, url: fullUrl, status: response.status, authRequired: true };
      } else {
        console.log(`  ⚠️  Server Error: ${fullUrl} (Status: ${response.status})`);
      }
      
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        console.log(`  ⏰ TIMEOUT: ${fullUrl}`);
      } else {
        console.log(`  ❌ FAILED: ${fullUrl} - ${error.message}`);
      }
    }
  }
  
  console.log(`  💥 All URLs failed for ${endpoint}`);
  return { success: false };
}

// Main test function
async function runConnectionTests() {
  console.log('🚀 Starting Railway Backend Connection Tests');
  console.log('=' .repeat(50));
  
  const results = [];
  
  for (const endpoint of TEST_ENDPOINTS) {
    const result = await testConnection(endpoint);
    results.push({ endpoint, ...result });
    
    // Add delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Summary
  console.log('\n📊 Test Results Summary');
  console.log('=' .repeat(50));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ Successful connections: ${successful.length}/${results.length}`);
  console.log(`❌ Failed connections: ${failed.length}/${results.length}`);
  
  if (successful.length > 0) {
    console.log('\n🎯 Working Endpoints:');
    successful.forEach(result => {
      const authNote = result.authRequired ? ' (Auth Required - Normal)' : '';
      console.log(`  • ${result.endpoint} → ${result.url}${authNote}`);
    });
  }
  
  if (failed.length > 0) {
    console.log('\n💥 Failed Endpoints:');
    failed.forEach(result => {
      console.log(`  • ${result.endpoint} - All URLs failed`);
    });
  }
  
  // Recommendations
  console.log('\n💡 Recommendations:');
  if (successful.length === 0) {
    console.log('  🔧 Check Railway deployment status');
    console.log('  🔧 Verify backend is listening on PORT environment variable');
    console.log('  🔧 Check Railway logs for errors');
  } else if (successful.length < results.length) {
    console.log('  🔧 Some endpoints failed - check backend API configuration');
    console.log('  🔧 Verify all required endpoints are implemented');
  } else {
    console.log('  🎉 All tests passed! Backend connection is working properly');
    console.log('  🎉 You can now configure Vercel with the working URL');
  }
  
  return results;
}

// Environment variable test
function testEnvironmentVariables() {
  console.log('\n🔧 Environment Variables Check');
  console.log('=' .repeat(50));
  
  const envVars = {
    'VITE_API_BASE_URL': import.meta?.env?.VITE_API_BASE_URL || process.env?.VITE_API_BASE_URL,
    'VITE_RAILWAY_PUBLIC_URL': import.meta?.env?.VITE_RAILWAY_PUBLIC_URL || process.env?.VITE_RAILWAY_PUBLIC_URL
  };
  
  Object.entries(envVars).forEach(([key, value]) => {
    if (value) {
      console.log(`  ✅ ${key}: ${value}`);
    } else {
      console.log(`  ⚠️  ${key}: Not set (will use fallback)`);
    }
  });
}

// Export for use in different environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { runConnectionTests, testConnection, testEnvironmentVariables };
}

// Auto-run if in browser
if (typeof window !== 'undefined') {
  console.log('🌐 Browser environment detected');
  testEnvironmentVariables();
  
  // Make functions available globally
  window.testRailwayConnection = runConnectionTests;
  window.testSingleEndpoint = testConnection;
  
  console.log('\n📝 Available commands:');
  console.log('  • testRailwayConnection() - Run all tests');
  console.log('  • testSingleEndpoint("/api/endpoint") - Test specific endpoint');
}

// Auto-run if in Node.js
if (typeof require !== 'undefined' && require.main === module) {
  runConnectionTests().catch(console.error);
}