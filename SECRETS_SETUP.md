# 🔐 Secrets Setup Guide

## How Secrets Work in Cloudflare Workers

### 🏠 Local Development
- **File**: `.dev.vars` (for `wrangler dev`)
- **Key**: `MY_SECRET_KEY=dev-secret-key-123`
- **Usage**: Only for local testing
- **Security**: File is gitignored, won't be committed

### ☁️ Production/Cloud
- **Command**: `wrangler secret put MY_SECRET_KEY`
- **Storage**: Encrypted in Cloudflare's secure vault
- **Usage**: When deployed with `wrangler deploy`
- **Security**: Never visible in code or config files

## 🔄 How It Works

```javascript
// In your Worker code:
const apiKey = request.headers.get("x-api-key");
const VALID_KEY = env.MY_SECRET_KEY; // Gets from .dev.vars locally, cloud when deployed

if (apiKey !== VALID_KEY) {
  return new Response("Unauthorized", { status: 401 });
}
```

## 🧪 For Testing

### Local Testing (wrangler dev):
- Use API key: `dev-secret-key-123`
- Wrangler reads from `.dev.vars` file

### Production Testing (after deploy):
- Use the actual secret you set with `wrangler secret put`
- Wrangler gets it from Cloudflare's secure storage

## 🚀 Commands Summary

```bash
# Local development
echo "MY_SECRET_KEY=dev-secret-key-123" > .dev.vars
wrangler dev

# Production deployment
wrangler secret put MY_SECRET_KEY  # Enter your production key
wrangler deploy
```

## 🔒 Security Best Practices

1. **Never commit secrets** - `.dev.vars` is gitignored
2. **Different keys for dev/prod** - Use simple keys locally, strong keys in production
3. **Rotate production keys** - Change them periodically
4. **Use environment-specific keys** - Different keys for staging/production

## 📝 Current Setup

- **Demo/Local key**: `112233` (in `.dev.vars`)
- **Production key**: Set via `wrangler secret put MY_SECRET_KEY`
- **Postman collection**: Pre-configured with demo key `112233`