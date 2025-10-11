# Testing URL Shortener API in Postman

## 🚀 Quick Setup

### 1. Start the Development Server
```bash
cd my-api
wrangler dev
```
Your API will be running at `http://127.0.0.1:8787`

### 2. Import Collection to Postman
1. Open Postman
2. Click **Import** button
3. Select `postman-collection.json` from this folder
4. Collection "URL Shortener API" will be imported

### 3. Update Variables
1. Click on the collection name
2. Go to **Variables** tab
3. Update these values:
   - `base_url`: `http://127.0.0.1:8787` (for local) or your deployed URL
   - `api_key`: Your actual secret key (the one you set with `wrangler secret put`)

## 🧪 Test Scenarios

### Test 1: Create Short URL with Custom Code
- **Request**: `POST /shorten`
- **Headers**: `x-api-key: {{api_key}}`
- **Body**:
```json
{
  "url": "https://github.com/cloudflare/workers-sdk",
  "customCode": "cf-workers"
}
```
- **Expected Response**:
```json
{
  "shortUrl": "http://127.0.0.1:8787/cf-workers",
  "longUrl": "https://github.com/cloudflare/workers-sdk",
  "shortCode": "cf-workers",
  "clicks": 0
}
```

### Test 2: Create Short URL with Random Code
- **Request**: `POST /shorten`
- **Body**:
```json
{
  "url": "https://developers.cloudflare.com/workers/"
}
```
- **Expected**: Random 6-character code generated

### Test 3: Get Statistics
- **Request**: `GET /stats/cf-workers`
- **Headers**: `x-api-key: {{api_key}}`
- **Expected**: URL info with click count

### Test 4: Test Redirect
- **Request**: `GET /cf-workers`
- **No headers needed** (public endpoint)
- **Expected**: 302 redirect to original URL
- **Note**: In Postman, disable "Automatically follow redirects" to see the 302 response

### Test 5: Delete Short URL
- **Request**: `DELETE /cf-workers`
- **Headers**: `x-api-key: {{api_key}}`
- **Expected**: Confirmation message

### Test 6: Unauthorized Access
- **Request**: `POST /shorten`
- **Headers**: `x-api-key: wrong-key`
- **Expected**: 401 Unauthorized error

## 🔧 Postman Settings for Testing Redirects

To properly test redirects in Postman:

1. Go to **Settings** (gear icon)
2. Turn OFF "Automatically follow redirects"
3. Now you can see the 302 response with `Location` header

## 📊 What to Look For

### Successful Responses:
- ✅ Status 200/201 for creation
- ✅ Status 302 for redirects
- ✅ Proper JSON responses
- ✅ Click counts increment

### Error Responses:
- ❌ Status 401 for wrong API key
- ❌ Status 404 for non-existent short codes
- ❌ Status 409 for duplicate custom codes
- ❌ Status 400 for invalid URLs

## 🌐 Testing Production

Once deployed with `wrangler deploy`:
1. Update `base_url` variable to your Worker URL
2. Run the same tests
3. Your short URLs will work globally!

## 💡 Pro Tips

- Use Postman **Tests** tab to add assertions
- Save responses as examples for documentation
- Use **Pre-request Scripts** for dynamic data
- Create **Environments** for dev/staging/prod