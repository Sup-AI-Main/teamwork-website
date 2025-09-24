const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:8080';

// Use the admin credentials from DatabaseInitializationService
const adminUser = {
    email: 'admin@test.com',
    password: 'admin1234'
};

let authToken = null;

async function login() {
    try {
        console.log('🔐 Attempting login with admin credentials...');
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(adminUser)
        });
        
        console.log('Login response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            authToken = data.accessToken;
            console.log('✅ Login successful');
            console.log('User info:', {
                email: data.user?.email,
                role: data.user?.role,
                credits: data.user?.credits
            });
            return true;
        } else {
            const errorText = await response.text();
            console.log('❌ Login failed:', response.status, errorText);
            return false;
        }
    } catch (error) {
        console.log('❌ Login error:', error.message);
        return false;
    }
}

async function createPaymentIntent() {
    try {
        console.log('\n💳 Creating payment intent...');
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
            console.log('✅ Payment intent created successfully!');
            console.log('Payment details:', {
                checkoutId: data.checkoutId,
                transactionId: data.transactionId,
                amount: data.amount,
                currency: data.currency,
                status: data.status
            });
            return data;
        } else {
            const errorText = await response.text();
            console.log('❌ Payment intent failed:', response.status, errorText);
            return null;
        }
    } catch (error) {
        console.log('❌ Payment intent error:', error.message);
        return null;
    }
}

async function confirmPayment(checkoutId, transactionId) {
    try {
        console.log('\n✅ Attempting payment confirmation...');
        console.log('Checkout ID:', checkoutId);
        console.log('Transaction ID:', transactionId);
        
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
        
        console.log('Payment confirmation response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Payment confirmed successfully!');
            console.log('Confirmation result:', data);
            return data;
        } else {
            const errorText = await response.text();
            console.log('❌ Payment confirmation failed:', response.status, errorText);
            return null;
        }
    } catch (error) {
        console.log('❌ Payment confirmation error:', error.message);
        return null;
    }
}

async function checkPaymentDatabase() {
    try {
        console.log('\n📊 Checking payment database...');
        const response = await fetch(`${API_BASE_URL}/api/payments/debug/list`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Payment database check successful!');
            console.log('Total payments:', data.totalPayments || 0);
            if (data.payments && data.payments.length > 0) {
                console.log('Recent payments:');
                data.payments.forEach((payment, index) => {
                    console.log(`  ${index + 1}. ID: ${payment.id}, Checkout: ${payment.checkoutId}, Status: ${payment.status}`);
                });
            } else {
                console.log('No payments found in database');
            }
            return data;
        } else {
            const errorText = await response.text();
            console.log('❌ Payment database check failed:', response.status, errorText);
            return null;
        }
    } catch (error) {
        console.log('❌ Payment database check error:', error.message);
        return null;
    }
}

async function testCompletePaymentFlow() {
    console.log('🚀 Testing Complete Payment Flow with Admin User');
    console.log('=' .repeat(60));
    
    // Step 1: Login with admin credentials
    const loginSuccess = await login();
    if (!loginSuccess) {
        console.log('\n❌ Cannot proceed without authentication');
        return;
    }
    
    // Step 2: Check initial payment database state
    await checkPaymentDatabase();
    
    // Step 3: Create payment intent
    const paymentIntent = await createPaymentIntent();
    if (!paymentIntent) {
        console.log('\n❌ Cannot proceed without payment intent');
        return;
    }
    
    // Step 4: Check payment database after creation
    console.log('\n📊 Checking database after payment intent creation...');
    await checkPaymentDatabase();
    
    // Step 5: Try to confirm payment (this should trigger the "Payment not found" error)
    console.log('\n🔍 Testing payment confirmation (expecting "Payment not found" error)...');
    await confirmPayment(paymentIntent.checkoutId, paymentIntent.transactionId || paymentIntent.checkoutId);
    
    // Step 6: Final database check
    console.log('\n📊 Final database state:');
    await checkPaymentDatabase();
    
    console.log('\n🏁 Payment flow test completed!');
    console.log('=' .repeat(60));
}

// Run the complete test
testCompletePaymentFlow().catch(console.error);