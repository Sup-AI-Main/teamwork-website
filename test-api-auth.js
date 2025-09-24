// Simple test to check if user is authenticated and can access protected endpoints

const API_BASE_URL = 'http://localhost:8080';

// Get token from localStorage (simulating browser environment)
function getToken() {
    // In a real browser, this would be localStorage.getItem('accessToken')
    // For testing, we'll need to manually provide a token
    return null; // Replace with actual token if available
}

// Test authentication by calling a protected endpoint
async function testAuth() {
    const token = getToken();
    
    console.log('Testing authentication...');
    console.log('Token available:', !!token);
    
    if (!token) {
        console.log('No token found - user likely not authenticated');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/credits/balance`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            mode: 'cors',
            credentials: 'include'
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('API Response:', data);
            console.log('Authentication: SUCCESS');
        } else {
            console.log('Authentication: FAILED');
            console.log('Error:', response.statusText);
        }
    } catch (error) {
        console.log('Network error:', error.message);
    }
}

// Test payment confirmation endpoint
async function testPaymentConfirm() {
    const token = getToken();
    
    if (!token) {
        console.log('Cannot test payment confirmation - no token');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/payments/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                checkoutId: 'test-checkout-id',
                transactionId: 'test-transaction-id'
            }),
            mode: 'cors',
            credentials: 'include'
        });
        
        console.log('Payment confirm response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Payment confirm response:', data);
        } else {
            const errorText = await response.text();
            console.log('Payment confirm error:', errorText);
        }
    } catch (error) {
        console.log('Payment confirm network error:', error.message);
    }
}

// Instructions for manual testing
console.log('=== API Authentication Test ===');
console.log('To test:');
console.log('1. Open browser developer tools');
console.log('2. Go to Application/Storage -> Local Storage');
console.log('3. Copy the accessToken value');
console.log('4. Replace the getToken() function return value with the actual token');
console.log('5. Run testAuth() and testPaymentConfirm() in the console');

// Export functions for manual testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { testAuth, testPaymentConfirm };
}