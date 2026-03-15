// src/app/sitemap.xml/route.ts
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface SitemapPage {
  path: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com';

  const staticPages: SitemapPage[] = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/artiklar", changefreq: "daily", priority: "0.8" },
    { path: "/kontakta", changefreq: "monthly", priority: "0.6" },
  ];

  try {
    await connectDB();

    const articles = await Article.find({ status: 'published' })
      .select('slug publishedDate updatedAt')
      .sort({ publishedDate: -1 })
      .lean();

    const articlePages: SitemapPage[] = articles.map((article: any) => {
      const lastmod = article.updatedAt || article.publishedDate;
      return {
        path: `/artiklar/${article.slug}`,
        changefreq: "monthly",
        priority: "0.7",
        lastmod: new Date(lastmod).toISOString().split('T')[0],
      };
    });

    const allPages: SitemapPage[] = [...staticPages, ...articlePages];

    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${allPages
    .map(
      (page) => `
  <url>
    <loc>${baseUrl}${page.path}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>${page.lastmod ? `
    <lastmod>${page.lastmod}</lastmod>` : ''}
  </url>`.trim()
    )
    .join("\n")}
</urlset>`;

    return new Response(body, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);

    const fallbackBody = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map(
      (page) => `
  <url>
    <loc>${baseUrl}${page.path}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`.trim()
    )
    .join("\n")}
</urlset>`;

    return new Response(fallbackBody, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=300",
      },
    });
  }
}
