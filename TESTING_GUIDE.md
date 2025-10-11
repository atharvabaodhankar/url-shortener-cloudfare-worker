# 🧪 Testing Guide

Comprehensive testing guide for the URL Shortener API using multiple tools and approaches.

## 🚀 Quick Test Setup

### Prerequisites
- API running locally (`wrangler dev --local`) or deployed
- API key configured (local: in `.dev.vars`, production: via `wrangler secret`)

### Test Environment Variables
```bash
# Demo/Testing (Production)
BASE_URL="https://my-api.baodhankaratharva.workers.dev"
API_KEY="112233"  # Demo API key for testing

# Local development
BASE_URL="http://127.0.0.1:8787"
API_KEY="112233"  # Local dev key

# Production testing  
BASE_URL="https://my-api.baodhankaratharva.workers.dev"
API_KEY="112233"  # Demo key or your production key
```

## 📮 Postman Testing

### 1. Import Collection
1. **Open Postman**
2. **Click Import** → Select `postman-collection.json`
3. **Collection imported**: "URL Shortener API"

### 2. Configure Variables
1. **Click collection name** → **Variables** tab
2. **Update values** (or use defaults):
   - `base_url`: Your API URL
   - `api_key`: `112233` (demo key, already set)

### 3. Test Scenarios

#### Scenario 1: Complete Workflow
1. **"Create Short URL"** - Creates custom short code
2. **"Get URL Statistics"** - Shows 0 clicks initially
3. **"Test Redirect"** - Visit short URL (increments clicks)
4. **"Get URL Statistics"** again - Shows updated clicks
5. **"Delete Short URL"** - Removes the URL

#### Scenario 2: Random Short Codes
1. **"Create Random Short URL"** - Auto-generates 6-char code
2. **Test the generated code** with redirect and stats

#### Scenario 3: Error Testing
1. **"Test Unauthorized Access"** - Wrong API key → 401
2. **Create duplicate custom code** → 409 Conflict
3. **Stats for non-existent URL** → 404 Not Found

### 4. Postman Settings for Redirects
- **Turn OFF** "Automatically follow redirects" in Settings
- This lets you see the 302 response with `Location` header
- **Path**: Settings (⚙️) → General → Automatically follow redirects

## 💻 Command Line Testing

### cURL Examples

**Create Short URL:**
```bash
curl -X POST $BASE_URL/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"url": "https://github.com/cloudflare/workers-sdk", "customCode": "cf-workers"}'
```

**Get Statistics:**
```bash
curl $BASE_URL/stats/cf-workers \
  -H "x-api-key: $API_KEY"
```

**Test Redirect:**
```bash
curl -I $BASE_URL/cf-workers
# Look for: HTTP/1.1 302 Found
# Location: https://github.com/cloudflare/workers-sdk
```

**Delete URL:**
```bash
curl -X DELETE $BASE_URL/cf-workers \
  -H "x-api-key: $API_KEY"
```

### PowerShell Examples (Windows)

**Create Short URL:**
```powershell
$headers = @{
    "Content-Type" = "application/json"
    "x-api-key" = "5555"
}
$body = @{
    url = "https://example.com"
    customCode = "test123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$BASE_URL/shorten" -Method POST -Headers $headers -Body $body
```

**Get Statistics:**
```powershell
$headers = @{ "x-api-key" = "5555" }
Invoke-RestMethod -Uri "$BASE_URL/stats/test123" -Headers $headers
```

**Test Redirect:**
```powershell
Invoke-WebRequest -Uri "$BASE_URL/test123" -MaximumRedirection 0
# Check StatusCode: 302 and Headers.Location
```

## 🔧 Automated Testing

### Node.js Test Script

Create `test-suite.js`:
```javascript
const API_BASE = 'https://my-api.baodhankaratharva.workers.dev';
const API_KEY = '112233';

async function runTests() {
  console.log('🧪 Starting API Test Suite\n');
  
  try {
    // Test 1: Create URL
    console.log('1️⃣ Testing URL creation...');
    const createResponse = await fetch(`${API_BASE}/shorten`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify({
        url: 'https://example.com',
        customCode: 'test-auto'
      })
    });
    
    const created = await createResponse.json();
    console.log('✅ Created:', created);
    assert(createResponse.status === 200, 'Create should return 200');
    assert(created.shortCode === 'test-auto', 'Should use custom code');
    
    // Test 2: Get stats
    console.log('\n2️⃣ Testing statistics...');
    const statsResponse = await fetch(`${API_BASE}/stats/test-auto`, {
      headers: { 'x-api-key': API_KEY }
    });
    
    const stats = await statsResponse.json();
    console.log('✅ Stats:', stats);
    assert(statsResponse.status === 200, 'Stats should return 200');
    assert(stats.clicks === 0, 'Initial clicks should be 0');
    
    // Test 3: Test redirect
    console.log('\n3️⃣ Testing redirect...');
    const redirectResponse = await fetch(`${API_BASE}/test-auto`, {
      redirect: 'manual'
    });
    
    console.log('✅ Redirect status:', redirectResponse.status);
    assert(redirectResponse.status === 302, 'Should redirect with 302');
    
    // Test 4: Verify click increment
    console.log('\n4️⃣ Testing click tracking...');
    const updatedStats = await fetch(`${API_BASE}/stats/test-auto`, {
      headers: { 'x-api-key': API_KEY }
    });
    
    const updated = await updatedStats.json();
    console.log('✅ Updated stats:', updated);
    assert(updated.clicks === 1, 'Clicks should increment to 1');
    
    // Test 5: Delete URL
    console.log('\n5️⃣ Testing deletion...');
    const deleteResponse = await fetch(`${API_BASE}/test-auto`, {
      method: 'DELETE',
      headers: { 'x-api-key': API_KEY }
    });
    
    const deleteResult = await deleteResponse.json();
    console.log('✅ Deleted:', deleteResult);
    assert(deleteResponse.status === 200, 'Delete should return 200');
    
    console.log('\n🎉 All tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

runTests();
```

**Run the test:**
```bash
node test-suite.js
```

### Python Test Script

Create `test_api.py`:
```python
import requests
import json

API_BASE = 'https://my-api.baodhankaratharva.workers.dev'
API_KEY = '112233'

def test_api():
    print('🧪 Starting API Test Suite\n')
    
    # Test 1: Create URL
    print('1️⃣ Testing URL creation...')
    response = requests.post(f'{API_BASE}/shorten', 
        headers={'Content-Type': 'application/json', 'x-api-key': API_KEY},
        json={'url': 'https://python.org', 'customCode': 'python-test'}
    )
    
    created = response.json()
    print(f'✅ Created: {created}')
    assert response.status_code == 200
    assert created['shortCode'] == 'python-test'
    
    # Test 2: Get stats
    print('\n2️⃣ Testing statistics...')
    response = requests.get(f'{API_BASE}/stats/python-test',
        headers={'x-api-key': API_KEY}
    )
    
    stats = response.json()
    print(f'✅ Stats: {stats}')
    assert response.status_code == 200
    assert stats['clicks'] == 0
    
    # Test 3: Test redirect
    print('\n3️⃣ Testing redirect...')
    response = requests.get(f'{API_BASE}/python-test', allow_redirects=False)
    print(f'✅ Redirect status: {response.status_code}')
    assert response.status_code == 302
    
    # Cleanup
    print('\n🧹 Cleaning up...')
    requests.delete(f'{API_BASE}/python-test', headers={'x-api-key': API_KEY})
    
    print('\n🎉 All tests passed!')

if __name__ == '__main__':
    test_api()
```

**Run the test:**
```bash
python test_api.py
```

## 🔍 Manual Testing Checklist

### ✅ Basic Functionality
- [ ] Create short URL with custom code
- [ ] Create short URL with auto-generated code
- [ ] Redirect works and increments clicks
- [ ] Statistics show correct data
- [ ] Delete URL removes all data

### ✅ Error Handling
- [ ] Invalid URL returns 400
- [ ] Missing API key returns 401
- [ ] Wrong API key returns 401
- [ ] Duplicate custom code returns 409
- [ ] Non-existent URL stats return 404
- [ ] Non-existent URL redirect returns 404

### ✅ Edge Cases
- [ ] Very long URLs (2000+ characters)
- [ ] URLs with special characters
- [ ] Custom codes with special characters
- [ ] Empty request bodies
- [ ] Malformed JSON

### ✅ Performance
- [ ] Response times under 200ms for redirects
- [ ] Response times under 500ms for API calls
- [ ] Concurrent requests handled properly
- [ ] No memory leaks during extended use

## 📊 Load Testing

### Simple Load Test with cURL
```bash
# Test redirect performance
for i in {1..100}; do
  curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" \
    http://127.0.0.1:8787/your-test-code
done
```

### Apache Bench (ab)
```bash
# Install: apt-get install apache2-utils (Linux) or brew install httpie (Mac)

# Test redirect endpoint
ab -n 1000 -c 10 http://127.0.0.1:8787/your-test-code

# Test API endpoint
ab -n 100 -c 5 -H "x-api-key: 5555" \
  http://127.0.0.1:8787/stats/your-test-code
```

### Artillery Load Testing
Create `load-test.yml`:
```yaml
config:
  target: 'http://127.0.0.1:8787'
  phases:
    - duration: 60
      arrivalRate: 10
  defaults:
    headers:
      x-api-key: '5555'

scenarios:
  - name: 'Redirect test'
    weight: 70
    flow:
      - get:
          url: '/your-test-code'
  
  - name: 'Stats test'
    weight: 30
    flow:
      - get:
          url: '/stats/your-test-code'
```

**Run load test:**
```bash
npm install -g artillery
artillery run load-test.yml
```

## 🐛 Debugging Tests

### Enable Debug Logs
In your Worker code, debug logs will show in `wrangler dev` console:
```
[DEBUG] POST /shorten
[DEBUG] Created: abc123 -> https://example.com
[DEBUG] GET /stats/abc123
[DEBUG] Stats for: abc123
```

### Common Test Failures

**"Unauthorized" errors:**
- Check API key in headers
- Verify `.dev.vars` file for local testing
- Confirm `wrangler secret list` shows key for production

**"Short URL not found":**
- Ensure URL was created successfully first
- Check for typos in short codes
- Verify KV namespace is working

**Redirect not working:**
- Check for 302 status code
- Verify `Location` header is present
- Ensure original URL is valid

**Stats not updating:**
- Confirm redirect was accessed (generates click)
- Check KV storage is working
- Verify no caching issues

## 📈 Monitoring in Production

### Health Check Endpoint
Add to your testing routine:
```bash
# Simple health check
curl -I https://my-api.baodhankaratharva.workers.dev/nonexistent
# Should return 404, confirming API is responsive
```

### Uptime Monitoring
Set up external monitoring:
- **Pingdom**: Monitor redirect response times
- **UptimeRobot**: Check API availability
- **StatusCake**: Monitor from multiple locations

### Custom Monitoring Script
```bash
#!/bin/bash
# monitor.sh - Check API health every 5 minutes

while true; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://my-api.baodhankaratharva.workers.dev/health-check)
  if [ $STATUS -ne 404 ]; then
    echo "$(date): API unhealthy - Status: $STATUS"
    # Send alert (email, Slack, etc.)
  else
    echo "$(date): API healthy"
  fi
  sleep 300
done
```

## 🎯 Test Data Management

### Test URL Cleanup
```bash
# Clean up test URLs after testing
curl -X DELETE $BASE_URL/test123 -H "x-api-key: $API_KEY"
curl -X DELETE $BASE_URL/cf-workers -H "x-api-key: $API_KEY"
curl -X DELETE $BASE_URL/python-test -H "x-api-key: $API_KEY"
```

### Test Data Generator
```javascript
// Generate test URLs
function generateTestUrls(count = 10) {
  const urls = [];
  for (let i = 0; i < count; i++) {
    urls.push({
      url: `https://example.com/page-${i}`,
      customCode: `test-${i.toString().padStart(3, '0')}`
    });
  }
  return urls;
}

// Bulk create for testing
async function createTestUrls() {
  const testUrls = generateTestUrls(50);
  for (const testUrl of testUrls) {
    await fetch(`${API_BASE}/shorten`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify(testUrl)
    });
  }
}
```

---

This testing guide covers all aspects of validating your URL Shortener API. Use the appropriate testing method for your needs:

- **Postman** for interactive testing and API exploration
- **cURL/PowerShell** for quick command-line tests
- **Automated scripts** for regression testing
- **Load testing** for performance validation
- **Manual checklists** for comprehensive validation

Happy testing! 🧪✨