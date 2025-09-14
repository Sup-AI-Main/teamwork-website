/**
 * Vercel-Railway Connection Verification Script
 * 
 * This script helps verify that your Vercel frontend can connect to your Railway backend.
 * Run this in your browser's console on your Vercel-deployed frontend.
 */

// Configuration - Update these URLs
const RAILWAY_URL = 'https://your-railway-app.up.railway.app'; // Replace with your actual Railway URL
const VERCEL_URL = 'https://your-vercel-app.vercel.app';        // Replace with your actual Vercel URL

// Test functions
async function testConnection() {
    console.log('🔍 Starting Vercel-Railway Connection Test...');
    console.log('📍 Railway URL:', RAILWAY_URL);
    console.log('📍 Vercel URL:', VERCEL_URL);
    console.log('\n' + '='.repeat(50));
    
    // Test 1: Basic connectivity
    await testBasicConnectivity();
    
    // Test 2: CORS configuration
    await testCORS();
    
    // Test 3: API endpoints
    await testAPIEndpoints();
    
    // Test 4: Environment variables
    testEnvironmentVariables();
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Connection test completed!');
}

async function testBasicConnectivity() {
    console.log('\n🔗 Test 1: Basic Connectivity');
    try {
        const response = await fetch(`${RAILWAY_URL}/api/health`, {
            method: 'GET',
            mode: 'cors'
        });
        
        if (response.ok) {
            console.log('✅ Railway backend is reachable');
            console.log('📊 Status:', response.status);
        } else {
            console.log('❌ Railway backend returned error:', response.status);
        }
    } catch (error) {
        console.log('❌ Cannot reach Railway backend:', error.message);
        console.log('💡 Check if Railway URL is correct and backend is deployed');
    }
}

async function testCORS() {
    console.log('\n🌐 Test 2: CORS Configuration');
    try {
        const response = await fetch(`${RAILWAY_URL}/api/health`, {
            method: 'GET',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
                'Origin': window.location.origin
            }
        });
        
        if (response.ok) {
            console.log('✅ CORS is properly configured');
            console.log('📍 Origin allowed:', window.location.origin);
        } else {
            console.log('❌ CORS issue detected:', response.status);
        }
    } catch (error) {
        if (error.message.includes('CORS')) {
            console.log('❌ CORS Error:', error.message);
            console.log('💡 Add your Vercel domain to CORS_ALLOWED_ORIGINS in Railway');
        } else {
            console.log('❌ Network error:', error.message);
        }
    }
}

async function testAPIEndpoints() {
    console.log('\n🎯 Test 3: API Endpoints');
    
    const endpoints = [
        '/api/health',
        '/api/auth/me',
        '/api/chat/pdf-reader'
    ];
    
    for (const endpoint of endpoints) {
        try {
            const response = await fetch(`${RAILWAY_URL}${endpoint}`, {
                method: 'GET',
                mode: 'cors'
            });
            
            console.log(`📍 ${endpoint}: ${response.status} ${response.statusText}`);
        } catch (error) {
            console.log(`❌ ${endpoint}: ${error.message}`);
        }
    }
}

function testEnvironmentVariables() {
    console.log('\n⚙️  Test 4: Environment Variables');
    
    // Check if running on Vercel
    if (window.location.hostname.includes('vercel.app')) {
        console.log('✅ Running on Vercel deployment');
    } else {
        console.log('ℹ️  Running on local development');
    }
    
    // Check API base URL (if accessible)
    if (typeof import !== 'undefined' && import.meta && import.meta.env) {
        const apiUrl = import.meta.env.VITE_API_BASE_URL;
        console.log('📍 VITE_API_BASE_URL:', apiUrl || 'Not set');
        
        if (apiUrl && apiUrl.includes('railway.app')) {
            console.log('✅ Frontend is configured to use Railway backend');
        } else if (apiUrl && apiUrl.includes('localhost')) {
            console.log('⚠️  Frontend is configured for localhost (development mode)');
        } else {
            console.log('❌ Frontend API URL not properly configured');
        }
    } else {
        console.log('ℹ️  Environment variables not accessible from browser');
    }
}

// Helper function to get current configuration
function getCurrentConfig() {
    console.log('\n📋 Current Configuration:');
    console.log('🌐 Current URL:', window.location.href);
    console.log('🏠 Origin:', window.location.origin);
    console.log('🔧 User Agent:', navigator.userAgent.substring(0, 50) + '...');
    
    // Try to get API config if available
    if (window.API_CONFIG) {
        console.log('🎯 API Base URL:', window.API_CONFIG.BASE_URL);
    }
}

// Auto-run if script is executed directly
if (typeof window !== 'undefined') {
    console.log('🚀 Vercel-Railway Connection Verification Script Loaded!');
    console.log('📝 Usage: Call testConnection() to run all tests');
    console.log('📝 Usage: Call getCurrentConfig() to see current settings');
    
    // Make functions globally available
    window.testConnection = testConnection;
    window.getCurrentConfig = getCurrentConfig;
    
    // Show current config immediately
    getCurrentConfig();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testConnection,
        getCurrentConfig
    };
}