# 🔗 URL Shortener API

A fast, secure URL shortener built with Cloudflare Workers and KV storage. Create short links, track clicks, and manage your URLs with a simple REST API.

**🚀 Live Demo:** [https://my-api.baodhankaratharva.workers.dev](https://my-api.baodhankaratharva.workers.dev)  
**📂 GitHub:** [https://github.com/atharvabaodhankar/url-shortener-cloudfare-worker](https://github.com/atharvabaodhankar/url-shortener-cloudfare-worker)

## ✨ Features

- **🚀 Fast redirects** - Global edge network for instant redirects
- **📊 Click tracking** - Monitor how many times each link is used
- **🔐 Secure API** - API key authentication for management
- **🌍 Global deployment** - Works worldwide with low latency
- **💾 Persistent storage** - Uses Cloudflare KV for reliable data storage
- **🎯 Custom short codes** - Use your own memorable codes
- **🗑️ URL management** - Create, view stats, and delete URLs

## 🎯 Try It Now!

**Demo API Key:** `112233`

Use this key to test all endpoints immediately - no setup required!

## 🚀 Quick Start

### Prerequisites
- Node.js installed
- Cloudflare account
- Wrangler CLI installed (`npm install -g wrangler`)

### Setup
1. **Clone and install**:
   ```bash
   git clone https://github.com/atharvabaodhankar/url-shortener-cloudfare-worker
   cd url-shortener-cloudfare-worker/my-api
   npm install
   ```

2. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

3. **Create KV namespace**:
   ```bash
   wrangler kv namespace create "URL_STORE"
   ```

4. **Set your API secret**:
   ```bash
   wrangler secret put MY_SECRET_KEY
   # Enter your secure API key when prompted
   ```

5. **Deploy**:
   ```bash
   wrangler deploy
   ```

### Local Development
1. **Create local environment file**:
   ```bash
   echo "MY_SECRET_KEY=your-dev-key" > .dev.vars
   ```

2. **Start dev server**:
   ```bash
   wrangler dev --local
   ```

## 📚 API Documentation

### Base URL
- **Production**: `https://my-api.baodhankaratharva.workers.dev`
- **Local**: `http://127.0.0.1:8787`

### Authentication
All management endpoints require an API key in the header:
```
x-api-key: your-secret-key
```

**🎯 Try it now with demo key:**
```
x-api-key: 112233
```

---

## 🔗 Endpoints

### 1. Create Short URL
**`POST /shorten`**

Create a new short URL with optional custom code.

**Headers:**
```
Content-Type: application/json
x-api-key: your-secret-key
```

**Request Body:**
```json
{
  "url": "https://example.com/very/long/url",
  "customCode": "my-link"  // Optional
}
```

**Response (201):**
```json
{
  "shortUrl": "https://my-api.baodhankaratharva.workers.dev/my-link",
  "longUrl": "https://example.com/very/long/url",
  "shortCode": "my-link",
  "clicks": 0
}
```

**Error Responses:**
- `400` - Invalid URL provided
- `401` - Unauthorized (invalid API key)
- `409` - Custom code already exists

---

### 2. Get URL Statistics
**`GET /stats/{shortCode}`**

Get detailed statistics for a short URL.

**Headers:**
```
x-api-key: your-secret-key
```

**Response (200):**
```json
{
  "shortCode": "my-link",
  "longUrl": "https://example.com/very/long/url",
  "clicks": 42,
  "shortUrl": "https://my-api.baodhankaratharva.workers.dev/my-link"
}
```

**Error Responses:**
- `401` - Unauthorized (invalid API key)
- `404` - Short URL not found

---

### 3. Redirect to Long URL
**`GET /{shortCode}`**

Redirects to the original long URL. **No authentication required.**

**Response:**
- `302` - Redirect to original URL
- `404` - Short URL not found

**Example:**
```bash
curl -I https://my-api.baodhankaratharva.workers.dev/my-link
# HTTP/1.1 302 Found
# Location: https://example.com/very/long/url
```

---

### 4. Delete Short URL
**`DELETE /{shortCode}`**

Permanently delete a short URL and its statistics.

**Headers:**
```
x-api-key: your-secret-key
```

**Response (200):**
```json
{
  "message": "Short URL deleted"
}
```

**Error Responses:**
- `401` - Unauthorized (invalid API key)
- `404` - Short URL not found

---

## 💡 Usage Examples

### cURL Examples

**Create a short URL:**
```bash
curl -X POST https://my-api.baodhankaratharva.workers.dev/shorten \
  -H "Content-Type: application/json" \
  -H "x-api-key: 112233" \
  -d '{"url": "https://github.com/cloudflare/workers-sdk"}'
```

**Get statistics:**
```bash
curl https://my-api.baodhankaratharva.workers.dev/stats/abc123 \
  -H "x-api-key: 112233"
```

**Use the short URL:**
```bash
curl -I https://my-api.baodhankaratharva.workers.dev/abc123
```

**Delete a short URL:**
```bash
curl -X DELETE https://my-api.baodhankaratharva.workers.dev/abc123 \
  -H "x-api-key: 112233"
```

### JavaScript Examples

**Create short URL:**
```javascript
const response = await fetch('https://my-api.baodhankaratharva.workers.dev/shorten', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': '112233'
  },
  body: JSON.stringify({
    url: 'https://example.com',
    customCode: 'my-link'
  })
});

const data = await response.json();
console.log(data.shortUrl); // https://my-api.baodhankaratharva.workers.dev/my-link
```

**Get statistics:**
```javascript
const stats = await fetch('https://my-api.baodhankaratharva.workers.dev/stats/my-link', {
  headers: { 'x-api-key': '112233' }
}).then(r => r.json());

console.log(`Clicks: ${stats.clicks}`);
```

---

## 🧪 Testing

### Postman Collection
Import `postman-collection.json` for ready-to-use API tests.

1. **Import collection** into Postman
2. **Update variables**:
   - `base_url`: Your API URL
   - `api_key`: Your secret key
3. **Run tests** in order

### Manual Testing Flow
1. **Create** a short URL with custom code
2. **Visit** the short URL in browser (should redirect)
3. **Check stats** - clicks should increment
4. **Delete** the URL when done

---

## 🔧 Configuration

### Environment Variables
- `MY_SECRET_KEY` - Your API authentication key

### KV Namespace
- `URL_STORE` - Stores URL mappings and click counts

### Wrangler Configuration
See `wrangler.jsonc` for deployment settings.

---

## 🚀 Deployment

### Production Deployment
```bash
# Deploy to Cloudflare Workers
wrangler deploy

# Your API will be available at:
# https://my-api.baodhankaratharva.workers.dev
```

### Custom Domain
1. **Add custom domain** in Cloudflare dashboard
2. **Update DNS** to point to your Worker
3. **Update base URLs** in documentation

---

## 📊 Monitoring

### Built-in Analytics
- **Click tracking** - Automatic for all redirects
- **Request logs** - Available in Cloudflare dashboard
- **Performance metrics** - Response times and error rates

### Debug Logs
Enable debug logging in development:
```bash
wrangler dev --local
# Check console for [DEBUG] messages
```

---

## 🔒 Security

### API Key Management
- **Use strong keys** - Generate random, long API keys
- **Rotate regularly** - Change keys periodically
- **Environment-specific** - Different keys for dev/prod

### Rate Limiting
Consider adding rate limiting for production use:
```javascript
// Example: Limit to 100 requests per minute per IP
```

---

## 🛠️ Development

### Project Structure
```
my-api/
├── src/
│   └── index.js          # Main Worker code
├── wrangler.jsonc        # Wrangler configuration
├── package.json          # Dependencies
├── .dev.vars            # Local environment variables
├── postman-collection.json # API tests
└── README.md            # This file
```

### Local Development
```bash
# Start development server
wrangler dev --local

# Test endpoints
curl http://127.0.0.1:8787/shorten -X POST \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-dev-key" \
  -d '{"url": "https://example.com"}'
```

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

## 🆘 Support

### Common Issues

**"Unauthorized" errors:**
- Check your API key is correct
- Ensure `x-api-key` header is set
- Verify `.dev.vars` file for local development

**"Short URL not found":**
- Confirm the short code exists
- Check for typos in the URL
- Verify KV namespace is properly configured

**Deployment issues:**
- Run `wrangler login` to authenticate
- Check KV namespace ID in `wrangler.jsonc`
- Ensure secrets are set with `wrangler secret put`

### Getting Help
- **Cloudflare Workers Docs**: https://developers.cloudflare.com/workers/
- **Wrangler CLI Docs**: https://developers.cloudflare.com/workers/wrangler/
- **KV Storage Docs**: https://developers.cloudflare.com/workers/runtime-apis/kv/

---

**Built with ❤️ using Cloudflare Workers**