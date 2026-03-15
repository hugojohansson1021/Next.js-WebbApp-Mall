export const runtime = "edge";

export function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com';
  const content = `
User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Sitemap: ${baseUrl}/sitemap.xml
  `.trim();

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain",
    },
  });
}
