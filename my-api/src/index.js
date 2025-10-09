export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Simple route handling
    if (url.pathname === "/api/hello") {
      return new Response(
        JSON.stringify({ message: "Hello from Atharva’s Cloudflare Worker API!" }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response("Not Found", { status: 404 });
  },
};
