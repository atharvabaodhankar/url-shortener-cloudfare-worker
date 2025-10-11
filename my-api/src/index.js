export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		const headers = {
			'Content-Type': 'application/json',
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
		};

		console.log(`[DEBUG] ${request.method} ${url.pathname}`);

		// Handle CORS preflight
		if (request.method === 'OPTIONS') {
			return new Response(null, { headers });
		}

		// Route: POST /shorten - Create short URL
		if (request.method === 'POST' && url.pathname === '/shorten') {
			const apiKey = request.headers.get('x-api-key');
			if (apiKey !== env.MY_SECRET_KEY) {
				return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
			}

			const { url: longUrl, customCode } = await request.json();

			if (!longUrl || !isValidUrl(longUrl)) {
				return new Response(JSON.stringify({ error: 'Valid URL required' }), { status: 400, headers });
			}

			const shortCode = customCode || generateShortCode();

			// Check if custom code already exists
			if (await env.URL_STORE.get(shortCode)) {
				return new Response(JSON.stringify({ error: 'Short code already exists' }), { status: 409, headers });
			}

			await env.URL_STORE.put(shortCode, longUrl);
			await env.URL_STORE.put(`clicks:${shortCode}`, '0');
			console.log(`[DEBUG] Created: ${shortCode} -> ${longUrl}`);

			return new Response(
				JSON.stringify({
					shortUrl: `${url.origin}/${shortCode}`,
					longUrl,
					shortCode,
					clicks: 0,
				}),
				{ headers }
			);
		}

		// Route: GET /stats/:code - Get URL statistics
		if (request.method === 'GET' && url.pathname.startsWith('/stats/')) {
			const apiKey = request.headers.get('x-api-key');
			if (apiKey !== env.MY_SECRET_KEY) {
				return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
			}

			const shortCode = url.pathname.replace('/stats/', '');
			console.log(`[DEBUG] Stats for: ${shortCode}`);

			const longUrl = await env.URL_STORE.get(shortCode);
			if (!longUrl) {
				return new Response(JSON.stringify({ error: 'Short URL not found' }), { status: 404, headers });
			}

			const clicks = (await env.URL_STORE.get(`clicks:${shortCode}`)) || '0';

			return new Response(
				JSON.stringify({
					shortCode,
					longUrl,
					clicks: parseInt(clicks),
					shortUrl: `${url.origin}/${shortCode}`,
				}),
				{ headers }
			);
		}

		// Route: DELETE /:code - Delete short URL
		if (request.method === 'DELETE' && url.pathname.length > 1) {
			const apiKey = request.headers.get('x-api-key');
			if (apiKey !== env.MY_SECRET_KEY) {
				return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
			}

			const shortCode = url.pathname.slice(1);
			const longUrl = await env.URL_STORE.get(shortCode);

			if (!longUrl) {
				return new Response(JSON.stringify({ error: 'Short URL not found' }), { status: 404, headers });
			}

			await env.URL_STORE.delete(shortCode);
			await env.URL_STORE.delete(`clicks:${shortCode}`);

			return new Response(JSON.stringify({ message: 'Short URL deleted' }), { headers });
		}

		// Route: GET /:code - Redirect to long URL (PUBLIC - no auth needed)
		if (request.method === 'GET' && url.pathname.length > 1) {
			const shortCode = url.pathname.slice(1);
			console.log(`[DEBUG] Redirect for: ${shortCode}`);

			const longUrl = await env.URL_STORE.get(shortCode);
			if (!longUrl) {
				return new Response('Short URL not found', { status: 404 });
			}

			// Track click count
			const clickKey = `clicks:${shortCode}`;
			const currentClicks = (await env.URL_STORE.get(clickKey)) || '0';
			await env.URL_STORE.put(clickKey, String(parseInt(currentClicks) + 1));

			return Response.redirect(longUrl, 302);
		}

		return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
	},
};

function generateShortCode() {
	const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	let result = '';
	for (let i = 0; i < 6; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
}

function isValidUrl(string) {
	try {
		new URL(string);
		return true;
	} catch (_) {
		return false;
	}
}