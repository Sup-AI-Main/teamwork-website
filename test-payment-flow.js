const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:8080';

// Test credentials
const testUser = {
    email: 'test@example.com',
    password: 'password123'
};

let authToken = null;

async function login() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testUser)
        });
        
        if (response.ok) {
            const data = await response.json();
            authToken = data.accessToken;
            console.log('✓ Login successful');
            return true;
        } else {
            console.log('✗ Login failed:', response.status);
            return false;
        }
    } catch (error) {
        console.log('✗ Login error:', error.message);
        return false;
    }
}

async function createPaymentIntent() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/payments/create-intent`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                packageName: 'basic',
                credits: 100,
                currency: 'USD'
            })
        });
        
        console.log('Payment intent response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✓ Payment intent created:', JSON.stringify(data, null, 2));
            return data;
        } else {
            const errorText = await response.text();
            console.log('✗ Payment intent failed:', errorText);
            return null;
        }
    } catch (error) {
        console.log('✗ Payment intent error:', error.message);
        return null;
    }
}

async function confirmPayment(checkoutId, transactionId) {
    try {
        console.log(`\n=== Testing Payment Confirmation ===`);
        console.log(`checkoutId: '${checkoutId}'`);
        console.log(`transactionId: '${transactionId}'`);
        
        const response = await fetch(`${API_BASE_URL}/api/payments/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                checkoutId: checkoutId,
                transactionId: transactionId
            })
        });
        
        console.log('Payment confirm response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✓ Payment confirmed:', JSON.stringify(data, null, 2));
            return data;
        } else {
            const errorText = await response.text();
            console.log('✗ Payment confirmation failed:', errorText);
            return null;
        }
    } catch (error) {
        console.log('✗ Payment confirmation error:', error.message);
        return null;
    }
}

async function testPaymentFlow() {
    console.log('=== Testing Payment Flow ===\n');
    
    // Step 1: Login
    const loginSuccess = await login();
    if (!loginSuccess) {
        console.log('Cannot proceed without authentication');
        return;
    }
    
    // Step 2: Create payment intent
    const paymentIntent = await createPaymentIntent();
    if (!paymentIntent) {
        console.log('Cannot proceed without payment intent');
        return;
    }
    
    // Step 3: Try to confirm payment with the checkout ID
    // This should fail because the payment hasn't been actually processed by Paddle
    await confirmPayment(paymentIntent.checkoutId, paymentIntent.transactionId || paymentIntent.checkoutId);
}

// Run the test
testPaymentFlow().catch(console.error);