# 📖 API Reference

Complete technical reference for the URL Shortener API.

## 🌐 Base Information

| Environment | Base URL                                       |
| ----------- | ---------------------------------------------- |
| Production  | `https://my-api.baodhankaratharva.workers.dev` |
| Local Dev   | `http://127.0.0.1:8787`                        |

## 🔐 Authentication

All management endpoints require API key authentication via header:

```http
x-api-key: your-secret-key
```

**🎯 Demo API Key for Testing:**

```http
x-api-key: 112233
```

_Use this key to try out all the API endpoints below!_

**Public endpoints** (no auth required):

- `GET /{shortCode}` - Redirect endpoint

---

## 📋 Endpoints Overview

| Method    | Endpoint        | Auth Required | Description          |
| --------- | --------------- | ------------- | -------------------- |
| `POST`    | `/shorten`      | ✅            | Create short URL     |
| `GET`     | `/stats/{code}` | ✅            | Get URL statistics   |
| `GET`     | `/{code}`       | ❌            | Redirect to long URL |
| `DELETE`  | `/{code}`       | ✅            | Delete short URL     |
| `OPTIONS` | `*`             | ❌            | CORS preflight       |

---

## 🔗 Detailed Endpoints

### POST /shorten

Create a new short URL.

**Request:**

```http
POST /shorten HTTP/1.1
Content-Type: application/json
x-api-key: 112233

{
  "url": "https://example.com/long/url",
  "customCode": "my-code"
}
```

**Parameters:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `url` | string | ✅ | Valid HTTP/HTTPS URL to shorten |
| `customCode` | string | ❌ | Custom short code (6 chars if not provided) |

**Response (201 Created):**

```json
{
  "shortUrl": "https://my-api.baodhankaratharva.workers.dev/my-code",
  "longUrl": "https://example.com/long/url",
  "shortCode": "my-code",
  "clicks": 0
}
```

**Error Responses:**

```json
// 400 Bad Request - Invalid URL
{
  "error": "Valid URL required"
}

// 401 Unauthorized - Missing/invalid API key
{
  "error": "Unauthorized"
}

// 409 Conflict - Custom code already exists
{
  "error": "Short code already exists"
}
```

---

### GET /stats/{shortCode}

Get statistics for a short URL.

**Request:**

```http
GET /stats/my-code HTTP/1.1
x-api-key: 112233
```

**Parameters:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `shortCode` | string | ✅ | The short code to get stats for |

**Response (200 OK):**

```json
{
  "shortCode": "my-code",
  "longUrl": "https://example.com/long/url",
  "clicks": 42,
  "shortUrl": "https://my-api.baodhankaratharva.workers.dev/my-code"
}
```

**Error Responses:**

```json
// 401 Unauthorized
{
  "error": "Unauthorized"
}

// 404 Not Found
{
  "error": "Short URL not found"
}
```

---

### GET /{shortCode}

Redirect to the original long URL. **No authentication required.**

**Request:**

```http
GET /my-code HTTP/1.1
```

**Response (302 Found):**

```http
HTTP/1.1 302 Found
Location: https://example.com/long/url
```

**Side Effects:**

- Increments click counter for the short URL
- Updates statistics in real-time

**Error Response (404 Not Found):**

```
Short URL not found
```

---

### DELETE /{shortCode}

Permanently delete a short URL and all its data.

**Request:**

```http
DELETE /my-code HTTP/1.1
x-api-key: 112233
```

**Response (200 OK):**

```json
{
  "message": "Short URL deleted"
}
```

**Side Effects:**

- Removes URL mapping from storage
- Deletes click statistics
- Short code becomes available for reuse

**Error Responses:**

```json
// 401 Unauthorized
{
  "error": "Unauthorized"
}

// 404 Not Found
{
  "error": "Short URL not found"
}
```

---

### OPTIONS \*

Handle CORS preflight requests.

**Request:**

```http
OPTIONS /shorten HTTP/1.1
Origin: https://example.com
Access-Control-Request-Method: POST
Access-Control-Request-Headers: x-api-key
```

**Response (200 OK):**

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, x-api-key
```

---

## 📊 Data Models

### Short URL Object

```typescript
interface ShortUrl {
  shortCode: string; // The short identifier
  longUrl: string; // Original URL
  clicks: number; // Number of times accessed
  shortUrl: string; // Full short URL
}
```

### Create Request

```typescript
interface CreateRequest {
  url: string; // Required: URL to shorten
  customCode?: string; // Optional: Custom short code
}
```

### Error Response

```typescript
interface ErrorResponse {
  error: string; // Human-readable error message
}
```

---

## 🔧 Technical Details

### Short Code Generation

- **Length**: 6 characters
- **Characters**: `a-z`, `A-Z`, `0-9` (62 possible characters)
- **Collision handling**: Automatic retry with new code
- **Custom codes**: User-defined, validated for uniqueness

### Click Tracking

- **Storage**: Separate KV key `clicks:{shortCode}`
- **Increment**: Atomic operation on each redirect
- **Initial value**: `0` when URL is created

### Storage Schema

```
KV Store Structure:
├── {shortCode} → {longUrl}           // URL mapping
└── clicks:{shortCode} → {clickCount} // Click counter
```

### Rate Limiting

Currently no rate limiting implemented. Consider adding:

- Per-IP limits for creation endpoints
- Global rate limiting for abuse prevention

---

## 🌍 CORS Configuration

The API supports cross-origin requests with these headers:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, x-api-key
```

**Preflight requests** are handled automatically for complex requests.

---

## 🚨 Error Handling

### HTTP Status Codes

| Code  | Meaning               | When                    |
| ----- | --------------------- | ----------------------- |
| `200` | OK                    | Successful GET/DELETE   |
| `201` | Created               | Successful POST         |
| `302` | Found                 | Successful redirect     |
| `400` | Bad Request           | Invalid input data      |
| `401` | Unauthorized          | Missing/invalid API key |
| `404` | Not Found             | Resource doesn't exist  |
| `409` | Conflict              | Resource already exists |
| `500` | Internal Server Error | Unexpected server error |

### Error Response Format

All errors return JSON with consistent structure:

```json
{
  "error": "Human-readable error message"
}
```

---

## 🔍 Debugging

### Debug Logs

In development mode, the API logs debug information:

```
[DEBUG] POST /shorten
[DEBUG] Created: abc123 -> https://example.com
[DEBUG] GET /stats/abc123
[DEBUG] Stats for: abc123
[DEBUG] Redirect for: abc123
```

### Health Check

Use any endpoint to verify API is running:

```bash
curl -I https://my-api.baodhankaratharva.workers.dev/nonexistent
# Should return 404, confirming API is responsive
```

---

## 📈 Performance

### Response Times

- **Redirect**: ~10-50ms (edge cached)
- **Create URL**: ~100-200ms (KV write)
- **Get stats**: ~50-100ms (KV read)
- **Delete URL**: ~100-200ms (KV delete)

### Scalability

- **Global edge network**: Requests served from nearest location
- **KV storage**: Eventually consistent, globally replicated
- **Concurrent requests**: Handled automatically by Workers platform

---

## 🔒 Security Considerations

### API Key Security

- Store securely using `wrangler secret put`
- Use different keys for different environments
- Rotate keys regularly
- Never commit keys to version control

### Input Validation

- URLs validated using `new URL()` constructor
- Short codes sanitized and validated
- Request size limits enforced by Workers platform

### HTTPS Only

- All production traffic should use HTTPS
- HTTP redirects are supported but not recommended

---

## 📚 SDK Examples

### Node.js/JavaScript

```javascript
class UrlShortener {
  constructor(baseUrl, apiKey) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async shorten(url, customCode) {
    const response = await fetch(`${this.baseUrl}/shorten`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
      },
      body: JSON.stringify({ url, customCode }),
    });
    return response.json();
  }

  async getStats(shortCode) {
    const response = await fetch(`${this.baseUrl}/stats/${shortCode}`, {
      headers: { "x-api-key": this.apiKey },
    });
    return response.json();
  }

  async delete(shortCode) {
    const response = await fetch(`${this.baseUrl}/${shortCode}`, {
      method: "DELETE",
      headers: { "x-api-key": this.apiKey },
    });
    return response.json();
  }
}

// Usage
const shortener = new UrlShortener(
  "https://my-api.baodhankaratharva.workers.dev",
  "112233"
);
const result = await shortener.shorten("https://example.com");
```

### Python

```python
import requests

class UrlShortener:
    def __init__(self, base_url, api_key):
        self.base_url = base_url
        self.headers = {'x-api-key': api_key}

    def shorten(self, url, custom_code=None):
        data = {'url': url}
        if custom_code:
            data['customCode'] = custom_code

        response = requests.post(
            f'{self.base_url}/shorten',
            json=data,
            headers={**self.headers, 'Content-Type': 'application/json'}
        )
        return response.json()

    def get_stats(self, short_code):
        response = requests.get(
            f'{self.base_url}/stats/{short_code}',
            headers=self.headers
        )
        return response.json()

# Usage
shortener = UrlShortener('https://my-api.baodhankaratharva.workers.dev', '112233')
result = shortener.shorten('https://example.com')
```

---

This API reference provides complete technical documentation for integrating with the URL Shortener API.
