export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const upstreamDoH = "https://1.1.1.1/dns-query"; 
    const targetUrl = new URL(upstreamDoH);
    targetUrl.search = url.search;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("Host", new URL(upstreamDoH).hostname);
    requestHeaders.set("Accept", "application/dns-message");

    const newRequest = new Request(targetUrl, {
      method: request.method,
      headers: requestHeaders,
      body: request.method === "POST" ? await request.arrayBuffer() : null,
    });

    try {
      const response = await fetch(newRequest);
      return new Response(response.body, {
        status: response.status,
        headers: {
          "Content-Type": "application/dns-message",
          "Access-Control-Allow-Origin": "*",
        }
      });
    } catch (error) {
      return new Response("DoH Proxy Error: " + error.message, { status: 500 });
    }
  }
}