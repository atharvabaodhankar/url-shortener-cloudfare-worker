// Test script for the URL shortener API
// Run with: node test-api.js

const API_BASE = 'http://localhost:8787'; // or your deployed URL
const API_KEY = 'your-secret-key';

async function testAPI() {
  console.log('🧪 Testing URL Shortener API\n');

  // Test 1: Create a short URL
  console.log('1. Creating short URL...');
  const createResponse = await fetch(`${API_BASE}/shorten`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY
    },
    body: JSON.stringify({
      url: 'https://github.com/cloudflare/workers-sdk',
      customCode: 'cf-workers' // optional
    })
  });
  
  const created = await createResponse.json();
  console.log('✅ Created:', created);

  // Test 2: Get statistics
  console.log('\n2. Getting URL stats...');
  const statsResponse = await fetch(`${API_BASE}/stats/${created.shortCode}`, {
    headers: { 'x-api-key': API_KEY }
  });
  
  const stats = await statsResponse.json();
  console.log('📊 Stats:', stats);

  // Test 3: Test redirect (this would normally be done in browser)
  console.log('\n3. Testing redirect...');
  const redirectResponse = await fetch(`${API_BASE}/${created.shortCode}`, {
    redirect: 'manual'
  });
  console.log('🔗 Redirect status:', redirectResponse.status);
  console.log('🔗 Redirect location:', redirectResponse.headers.get('location'));

  // Test 4: Check updated stats
  console.log('\n4. Checking updated stats...');
  const updatedStats = await fetch(`${API_BASE}/stats/${created.shortCode}`, {
    headers: { 'x-api-key': API_KEY }
  });
  
  const updated = await updatedStats.json();
  console.log('📈 Updated stats:', updated);
}

testAPI().catch(console.error);