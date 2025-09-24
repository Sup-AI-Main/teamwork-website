// Simple test to verify local backend connectivity
const https = require('https');
const http = require('http');

const LOCAL_BACKEND = 'http://localhost:8080';

function testEndpoint(url, description) {
    return new Promise((resolve) => {
        const protocol = url.startsWith('https') ? https : http;
        
        const req = protocol.get(url, (res) => {
            console.log(`✓ ${description}: ${res.statusCode} ${res.statusMessage}`);
            resolve({ success: true, status: res.statusCode });
        });
        
        req.on('error', (error) => {
            console.log(`✗ ${description}: ${error.message}`);
            resolve({ success: false, error: error.message });
        });
        
        req.setTimeout(10000, () => {
            console.log(`✗ ${description}: Timeout`);
            req.destroy();
            resolve({ success: false, error: 'Timeout' });
        });
    });
}

async function testBackend() {
    console.log('Testing Local Backend Connectivity...');
    console.log('=' .repeat(50));
    
    // Test basic endpoints
    await testEndpoint(`${LOCAL_BACKEND}/actuator/health`, 'Health Check');
    await testEndpoint(`${LOCAL_BACKEND}/api/auth/status`, 'Auth Status');
    await testEndpoint(`${LOCAL_BACKEND}/api/users/count`, 'Users Count');
    
    console.log('\nTesting Railway Backend...');
    console.log('=' .repeat(50));
    
    // Test Railway endpoints
    await testEndpoint('https://aitoolkithub-backend-production-deaf.up.railway.app/actuator/health', 'Railway Health (deaf)');
    await testEndpoint('https://aitoolkithub-backend-production.up.railway.app/actuator/health', 'Railway Health (main)');
    
    console.log('\nTest completed!');
}

testBackend().catch(console.error);