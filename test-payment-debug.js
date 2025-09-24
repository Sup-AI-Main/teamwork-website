const https = require('https');

// Configuration
const BACKEND_URL = 'https://aitoolkithub-backend-production.up.railway.app';
const TEST_USER_EMAIL = 'admin@test.com';
const TEST_PASSWORD = 'admin1234';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: BACKEND_URL.replace('https://', ''),
      port: 443,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsedData });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Test login
async function testLogin() {
  console.log('=== Testing Login ===');
  const result = await makeRequest('POST', '/api/auth/login', {
    email: TEST_USER_EMAIL,
    password: TEST_PASSWORD
  });
  
  console.log('Login Status:', result.status);
  console.log('Login Response:', JSON.stringify(result.data, null, 2));
  
  if (result.status === 200 && result.data.accessToken) {
    console.log('✅ Login successful, token obtained');
    return result.data.accessToken;
  } else {
    console.log('❌ Login failed');
    return null;
  }
}

// Test credit balance
async function testCreditBalance(token) {
  console.log('\n=== Testing Credit Balance ===');
  const headers = { 'Authorization': `Bearer ${token}` };
  const result = await makeRequest('GET', '/api/credits/balance', null, headers);
  
  console.log('Credit Balance Status:', result.status);
  console.log('Credit Balance Response:', JSON.stringify(result.data, null, 2));
  
  return result.status === 200 ? result.data.credits : null;
}

// Test payment intent creation
async function testPaymentIntent(token) {
  console.log('\n=== Creating Test Payment Intent ===');
  const headers = { 'Authorization': `Bearer ${token}` };
  const result = await makeRequest('POST', '/api/payments/create-intent', {
    packageName: 'basic',
    credits: 100
  }, headers);
  
  console.log('Payment Intent Status:', result.status);
  console.log('Payment Intent Response:', JSON.stringify(result.data, null, 2));
  
  return result.status === 200 ? result.data : null;
}

// Test payment confirmation
async function testPaymentConfirmation(token, checkoutId = null) {
  console.log('\n=== Testing Payment Confirmation ===');
  const headers = { 'Authorization': `Bearer ${token}` };
  
  // Use provided checkout ID or generate test IDs
  const testCheckoutId = checkoutId || 'test-checkout-' + Date.now();
  const testTransactionId = 'test-txn-' + Date.now();
  
  const result = await makeRequest('POST', '/api/payments/confirm', {
    checkoutId: testCheckoutId,
    transactionId: testTransactionId
  }, headers);
  
  console.log('Payment Confirmation Status:', result.status);
  console.log('Payment Confirmation Response:', JSON.stringify(result.data, null, 2));
  
  return result.status === 200;
}

// Test payment history
async function testPaymentHistory(token) {
  console.log('\n=== Testing Payment History ===');
  const headers = { 'Authorization': `Bearer ${token}` };
  const result = await makeRequest('GET', '/api/payments/history', null, headers);
  
  console.log('Payment History Status:', result.status);
  console.log('Payment History Response:', JSON.stringify(result.data, null, 2));
  
  return result.data;
}

// Main test function
async function runPaymentDebugTest() {
  console.log('Starting Payment Debug Test...');
  console.log('Backend URL:', BACKEND_URL);
  
  try {
    // Step 1: Login
    const token = await testLogin();
    if (!token) {
      console.log('❌ Cannot proceed without valid token');
      return;
    }
    
    // Step 2: Check initial balance
    const initialBalance = await testCreditBalance(token);
    
    // Step 3: Create payment intent
    const paymentIntent = await testPaymentIntent(token);
    
    // Step 4: Test payment confirmation
    const paymentSuccess = await testPaymentConfirmation(token, paymentIntent?.checkoutId);
    
    // Step 5: Check final balance
    const finalBalance = await testCreditBalance(token);
    
    // Step 6: Check payment history
    await testPaymentHistory(token);
    
    // Summary
    console.log('\n=== TEST SUMMARY ===');
    console.log('Initial Balance:', initialBalance || 'Unknown');
    console.log('Payment Result:', paymentSuccess ? 'Success' : 'Failed');
    console.log('Credits Added:', paymentSuccess ? 100 : 0);
    console.log('Final Balance:', finalBalance || 'Unknown');
    console.log('Balance Change:', (finalBalance && initialBalance) ? (finalBalance - initialBalance) : 'NaN');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
  }
}

// Run the test
if (require.main === module) {
  runPaymentDebugTest();
}

module.exports = { runPaymentDebugTest };