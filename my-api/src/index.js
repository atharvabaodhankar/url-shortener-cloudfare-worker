export default {
  async fetch(request, env, ctx) {
    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // ✅ Step 1: Check for correct API key
    const apiKey = request.headers.get("x-api-key");
    const VALID_KEY = env.MY_SECRET_KEY; // stored securely in environment variable

    if (apiKey !== VALID_KEY) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers }
      );
    }

    // ✅ Step 2: Handle normal request
    return new Response(
      JSON.stringify({ message: "Authorized access ✅" }),
      { headers }
    );
  },
};
