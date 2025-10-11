# 🚀 Deployment Guide

Complete guide for deploying your URL Shortener API to production.

## 📋 Prerequisites

- ✅ Cloudflare account (free tier works)
- ✅ Node.js installed (v16+)
- ✅ Wrangler CLI installed
- ✅ Git repository (optional but recommended)

## 🛠️ Initial Setup

### 1. Install Wrangler CLI
```bash
npm install -g wrangler
```

### 2. Login to Cloudflare
```bash
wrangler login
```
This opens your browser to authenticate with Cloudflare.

### 3. Verify Authentication
```bash
wrangler whoami
```
Should show your Cloudflare email and account ID.

## 🗄️ KV Storage Setup

### 1. Create Production KV Namespace
```bash
cd my-api
wrangler kv namespace create "URL_STORE"
```

**Expected output:**
```
✨ Success!
Add the following to your configuration file:
{
  "kv_namespaces": [
    {
      "binding": "URL_STORE",
      "id": "your-namespace-id-here"
    }
  ]
}
```

### 2. Update wrangler.jsonc
The namespace should be automatically added, but verify it looks like:
```jsonc
{
  "name": "my-api",
  "main": "src/index.js",
  "compatibility_date": "2025-10-04",
  "kv_namespaces": [
    {
      "binding": "URL_STORE",
      "id": "your-actual-namespace-id"
    }
  ]
}
```

### 3. Create Preview Namespace (Optional)
For testing before production:
```bash
wrangler kv namespace create "URL_STORE" --preview
```

## 🔐 Secrets Management

### 1. Set Production API Key
```bash
wrangler secret put MY_SECRET_KEY
```
**Enter a strong, unique API key when prompted.**

**Recommendations:**
- Use a password manager to generate a strong key
- At least 32 characters long
- Mix of letters, numbers, and symbols
- Different from your development key

### 2. Verify Secret
```bash
wrangler secret list
```
Should show `MY_SECRET_KEY` in the list.

## 🌐 Custom Domain (Optional)

### Option 1: Workers.dev Subdomain (Free)
Your API will be available at:
```
https://my-api.baodhankaratharva.workers.dev
```

### Option 2: Custom Domain
1. **Add domain to Cloudflare**:
   - Go to Cloudflare dashboard
   - Add your domain
   - Update nameservers

2. **Configure custom domain**:
   ```bash
   wrangler deploy
   # Then in Cloudflare dashboard:
   # Workers & Pages → my-api → Settings → Triggers
   # Add custom domain
   ```

## 🚀 Deployment

### 1. Deploy to Production
```bash
wrangler deploy
```

**Expected output:**
```
✨ Success! Deployed to https://my-api.baodhankaratharva.workers.dev
```

### 2. Test Deployment
```bash
# Test basic connectivity
curl https://my-api.baodhankaratharva.workers.dev/nonexistent
# Should return 404

# Test API creation
curl -X POST https://my-api.baodhankaratharva.workers.dev/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: 112233" \
  -d '{"url": "https://example.com"}'
```

## 📊 Monitoring Setup

### 1. Enable Analytics
In Cloudflare dashboard:
- Go to **Workers & Pages** → **my-api**
- Click **Analytics** tab
- View request metrics, error rates, and performance

### 2. Set Up Alerts (Optional)
- Go to **Notifications** in Cloudflare dashboard
- Create alerts for:
  - High error rates
  - Unusual traffic patterns
  - Worker failures

### 3. Log Streaming (Optional)
```bash
# View real-time logs
wrangler tail my-api
```

## 🔧 Environment Configuration

### Production vs Development

| Setting | Development | Production |
|---------|-------------|------------|
| **Base URL** | `http://127.0.0.1:8787` | `https://my-api.baodhankaratharva.workers.dev` |
| **API Key** | Simple (in `.dev.vars`) | Strong (via `wrangler secret`) |
| **KV Storage** | Local simulation | Global KV |
| **Logs** | Console output | Cloudflare dashboard |

### Update Your Applications
After deployment, update any applications using your API:

1. **Change base URL** to production URL
2. **Update API keys** to production keys
3. **Test all endpoints** in production environment

## 📈 Performance Optimization

### 1. Enable Smart Placement (Optional)
Add to `wrangler.jsonc`:
```jsonc
{
  "placement": { "mode": "smart" }
}
```

### 2. Configure Caching
The API automatically uses Cloudflare's edge network for optimal performance.

### 3. Monitor Performance
- Check **Analytics** in Cloudflare dashboard
- Monitor response times and error rates
- Set up alerts for performance degradation

## 🔒 Security Hardening

### 1. API Key Rotation
```bash
# Generate new key
wrangler secret put MY_SECRET_KEY
# Enter new key

# Update applications with new key
# Test thoroughly before removing old key access
```

### 2. Rate Limiting (Future Enhancement)
Consider implementing rate limiting for production:
```javascript
// Example: Add to your Worker code
const rateLimiter = new Map();
// Implement per-IP rate limiting
```

### 3. Domain Restrictions (Optional)
Add CORS restrictions if needed:
```javascript
// Modify headers in your Worker
"Access-Control-Allow-Origin": "https://yourdomain.com"
```

## 🔄 CI/CD Setup (Optional)

### GitHub Actions Example
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Cloudflare Workers

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm install
        
      - name: Deploy to Cloudflare Workers
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          workingDirectory: 'my-api'
```

### Setup Steps:
1. **Create API token** in Cloudflare dashboard
2. **Add token** to GitHub repository secrets
3. **Push to main branch** triggers deployment

## 🧪 Testing Production

### 1. Smoke Tests
```bash
# Set your production URL and key
PROD_URL="https://my-api.baodhankaratharva.workers.dev"
API_KEY="112233"

# Test 1: Create URL
curl -X POST $PROD_URL/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"url": "https://github.com", "customCode": "test-prod"}'

# Test 2: Use short URL
curl -I $PROD_URL/test-prod

# Test 3: Check stats
curl $PROD_URL/stats/test-prod \
  -H "x-api-key: $API_KEY"

# Test 4: Clean up
curl -X DELETE $PROD_URL/test-prod \
  -H "x-api-key: $API_KEY"
```

### 2. Load Testing (Optional)
Use tools like:
- **Apache Bench**: `ab -n 1000 -c 10 https://my-api.baodhankaratharva.workers.dev/test-url`
- **Artillery**: For more complex load testing
- **Postman**: Collection runner for API testing

## 📋 Post-Deployment Checklist

- [ ] ✅ API responds to requests
- [ ] ✅ Short URLs redirect correctly
- [ ] ✅ Statistics tracking works
- [ ] ✅ Authentication is enforced
- [ ] ✅ Custom domains configured (if applicable)
- [ ] ✅ Monitoring and alerts set up
- [ ] ✅ Documentation updated with production URLs
- [ ] ✅ Team notified of new API endpoints
- [ ] ✅ Old development URLs deprecated

## 🆘 Troubleshooting

### Common Deployment Issues

**"Namespace not found" error:**
```bash
# Check KV namespace configuration
wrangler kv:namespace list
# Verify ID matches wrangler.jsonc
```

**"Unauthorized" in production:**
```bash
# Verify secret is set
wrangler secret list
# Re-set if needed
wrangler secret put MY_SECRET_KEY
```

**"Worker not found" error:**
```bash
# Check deployment status
wrangler deployments list
# Redeploy if needed
wrangler deploy
```

**CORS issues:**
- Check `Access-Control-Allow-Origin` headers
- Verify preflight OPTIONS handling
- Test with browser developer tools

### Getting Help

1. **Cloudflare Community**: https://community.cloudflare.com/
2. **Workers Discord**: https://discord.gg/cloudflaredev
3. **Documentation**: https://developers.cloudflare.com/workers/
4. **Status Page**: https://www.cloudflarestatus.com/

## 🔄 Maintenance

### Regular Tasks
- **Monitor performance** weekly
- **Check error rates** in dashboard
- **Rotate API keys** quarterly
- **Update dependencies** monthly
- **Review access logs** for unusual patterns

### Scaling Considerations
- **KV limits**: 100k operations/day on free tier
- **Worker requests**: 100k requests/day on free tier
- **Upgrade to paid plan** for higher limits
- **Consider multiple Workers** for different regions

---

Your URL Shortener API is now ready for production! 🎉

Remember to:
- Keep your API keys secure
- Monitor performance regularly  
- Update documentation as you add features
- Test thoroughly before making changes