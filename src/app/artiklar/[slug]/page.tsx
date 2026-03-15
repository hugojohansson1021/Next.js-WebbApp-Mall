// src/app/artiklar/[slug]/page.tsx

/* eslint-disable */

import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import Link from 'next/link';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import ContactForm from '@/app/components/ContactForm';


/* eslint-disable @typescript-eslint/no-unused-vars
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface ArticleData {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage?: string;
  category: string;
  tags: string[];
  author: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  publishedDate: string;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  readingTime: number;
  createdAt: string;
  updatedAt: string;
}

// SSG: Pre-generera alla artikelsidor vid build-tid
export async function generateStaticParams() {
  try {
    await connectDB();
    
    // Hämta alla publicerade artiklar
    const articles = await Article.find({ 
      status: 'published' 
    }).select('slug').lean();

    console.log(`Generating static params for ${articles.length} articles`);

    return articles.map((article: any) => ({
      slug: article.slug,
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

async function getArticle(slug: string): Promise<ArticleData | null> {
  try {
    console.log('Searching for article with slug:', slug);
    console.log('Slug length:', slug.length);
    console.log('Slug as JSON:', JSON.stringify(slug));
    
    await connectDB();
    
    // Först, lista alla artiklar för att se vad som finns
    const allArticles = await Article.find({}).lean() as any[];
    console.log('Total articles in database:', allArticles.length);
    
    if (allArticles.length > 0) {
      console.log('Available slugs:', allArticles.map(a => `"${a.slug}"`));
      console.log('Available statuses:', allArticles.map(a => `"${a.status}"`));
    }
    
    // Hitta artikel med slug och som är publicerad
    const article = await Article.findOne({ 
      slug: slug, 
      status: 'published' 
    }).lean() as any;

    console.log('Found article with published status:', article ? 'YES' : 'NO');

    if (!article) {
      // Prova att hitta artikeln utan status-filter för debugging
      const anyArticle = await Article.findOne({ slug: slug }).lean() as any;
      console.log('Article exists with any status:', anyArticle ? `YES (status: ${anyArticle?.status})` : 'NO');
      
      // Prova case-insensitive sökning
      const caseInsensitive = await Article.findOne({ 
        slug: { $regex: new RegExp(`^${slug}$`, 'i') }
      }).lean() as any;
      console.log('Case-insensitive match:', caseInsensitive ? `YES (actual slug: "${caseInsensitive.slug}")` : 'NO');
      
      return null;
    }

    // Konvertera MongoDB ObjectId och Date till strings för serialisering
    return {
      _id: article._id.toString(),
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      featuredImage: article.featuredImage,
      category: article.category,
      tags: article.tags || [],
      author: article.author,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      metaKeywords: article.metaKeywords,
      publishedDate: article.publishedDate.toISOString(),
      status: article.status,
      featured: article.featured,
      readingTime: article.readingTime,
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Fel vid hämtning av artikel:', error);
    return null;
  }
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  // Format datum för visning
  const publishedDate = new Date(article.publishedDate).toLocaleDateString('sv-SE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const canonicalUrl = `https://example.com/artiklar/${article.slug}`;
  const wordCount = article.content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#article`,
        headline: article.title,
        description: article.metaDescription || article.excerpt,
        image: article.featuredImage || 'https://example.com/logo_wolf.png',
        author: {
          '@type': 'Person',
          name: article.author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Min Webbapp',
          logo: {
            '@type': 'ImageObject',
            url: 'https://example.com/logo_wolf.png',
          },
        },
        datePublished: article.publishedDate,
        dateModified: article.updatedAt,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        wordCount,
        articleSection: article.category,
        keywords: article.tags.join(', '),
        inLanguage: 'sv',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Hem',
            item: 'https://example.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Artiklar',
            item: 'https://example.com/artiklar',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#fff]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
      {/* Hero Section */}
      <div className="bg-gradient-to-t from-white via-white to-black mt-22 text-white py-10">
        <div className="max-w-4xl mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="text-sm mb-4">
            <Link href="/" className="hover:underline">Hem</Link>
            <span className="mx-2">›</span>
            <Link href="/artiklar" className="hover:underline">Artiklar</Link>
            <span className="mx-2">›</span>
            <span className="text-gray-400">{article.category}</span>
          </nav>

          {/* Article Meta */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="bg-green-300 px-3 py-1 text-black rounded-full text-sm">
                {article.category}
              </span>
              {article.featured && (
                <span className="bg-yellow-500 text-yellow-900 px-3 py-1 rounded-full text-sm font-medium">
                  Utvald artikel
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl mt-8 font-bold mb-4 text-black leading-tight">
              {article.title}
            </h1>
            
            <p className="text-xl text-black mb-6">
              {article.excerpt}
            </p>

            <div className="flex items-center gap-6 text-black">
              <span>Av: {article.author}</span>
              <span>•</span>
              <span>{publishedDate}</span>
              <span>•</span>
              <span>{article.readingTime} min läsning</span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Image */}
      {article.featuredImage && (
        <div className="max-w-4xl mx-auto px-4 -mt-8 mb-8">
          <img 
            src={article.featuredImage} 
            alt={article.title}
            className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
          />
        </div>
      )}

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 pb-12">
        <div className="prose prose-lg max-w-none">
          <div 
            dangerouslySetInnerHTML={{ __html: article.content }}
            className="article-content"
          />
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t">
            <h3 className="text-lg font-semibold mb-4">Taggar:</h3>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag: string) => (
                <span 
                  key={tag}
                  className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-gray-200 transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        

        {/* Inline styles för artikel-innehåll */}
        <style dangerouslySetInnerHTML={{
          __html: `
            .article-content h1 {
              font-size: 2.25rem;
              font-weight: 700;
              margin: 2rem 0 1rem 0;
              line-height: 1.2;
              color: #1F2937;
            }
            .article-content h2 {
              font-size: 1.875rem;
              font-weight: 600;
              margin: 1.5rem 0 1rem 0;
              line-height: 1.3;
              color: #374151;
            }
            .article-content h3 {
              font-size: 1.5rem;
              font-weight: 600;
              margin: 1.25rem 0 0.75rem 0;
              line-height: 1.4;
              color: #374151;
            }
            .article-content h4 {
              font-size: 1.25rem;
              font-weight: 600;
              margin: 1rem 0 0.5rem 0;
              color: #374151;
            }
            .article-content h5 {
              font-size: 1.125rem;
              font-weight: 600;
              margin: 1rem 0 0.5rem 0;
              color: #374151;
            }
            .article-content h6 {
              font-size: 1rem;
              font-weight: 600;
              margin: 1rem 0 0.5rem 0;
              color: #374151;
            }
            .article-content p {
              font-size: 1.125rem;
              margin: 1rem 0;
              line-height: 1.7;
              color: #4B5563;
            }
            .article-content strong {
              font-weight: 700;
              color: #1F2937;
            }
            .article-content em {
              font-style: italic;
            }
            .article-content ul, .article-content ol {
              margin: 1rem 0;
              padding-left: 2rem;
            }
            .article-content li {
              margin: 0.5rem 0;
              line-height: 1.6;
              color: #4B5563;
            }
            .article-content ul li {
              list-style-type: disc;
            }
            .article-content ol li {
              list-style-type: decimal;
            }
            .article-content blockquote {
              border-left: 4px solid #3B82F6;
              padding-left: 1rem;
              margin: 1.5rem 0;
              font-style: italic;
              color: #6B7280;
              background-color: #F8FAFC;
              padding: 1rem;
              border-radius: 0.375rem;
            }
            .article-content a {
              color: #2563EB;
              text-decoration: underline;
            }
            .article-content a:hover {
              color: #1D4ED8;
            }
            .article-content code {
              background-color: #F3F4F6;
              padding: 0.25rem 0.5rem;
              border-radius: 0.25rem;
              font-family: 'Courier New', monospace;
              font-size: 0.875rem;
              color: #DC2626;
            }
            .article-content pre {
              background-color: #1F2937;
              color: #F9FAFB;
              padding: 1rem;
              border-radius: 0.5rem;
              overflow-x: auto;
              margin: 1.5rem 0;
            }
            .article-content pre code {
              background-color: transparent;
              color: inherit;
              padding: 0;
            }
          `
        }} />
      </article>

      {/* CTA Section */}
<div className="relative mt-8 md:mt-16 pb-32 md:pb-48 pt-6 md:pt-8 border-t px-4 md:px-8">
  <h3 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6 text-black text-center">Vill du veta mer?</h3>
  <p className="text-sm md:text-base text-gray-600 text-center mb-6 md:mb-8 max-w-3xl mx-auto">
    Kontakta oss för mer information om våra tjänster.
  </p>

  <div className="text-center">
    <Link
      href="/kontakta"
      className="inline-block bg-green-200 text-black px-6 py-3 rounded-lg hover:bg-green-300 transition-colors font-medium"
    >
      Kontakta oss
    </Link>
  </div>

  {/* Bottom fade into contact form */}
  <div className="absolute bottom-0 left-0 right-0 h-20 md:h-24 bg-gradient-to-b from-transparent to-emerald-600 pointer-events-none" />
</div>

      {/* Contact Form */}
      <ContactForm />

      <Footer />
    </main>
  );
}

// SEO Metadata
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    return {
      title: 'Artikel hittades inte',
    };
  }

  const canonicalUrl = `https://example.com/artiklar/${article.slug}`;

  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    keywords: article.metaKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: article.metaTitle || article.title,
      description: article.metaDescription || article.excerpt,
      images: article.featuredImage ? [article.featuredImage] : [],
      type: 'article',
      publishedTime: article.publishedDate,
      authors: [article.author],
      tags: article.tags,
      url: canonicalUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.metaTitle || article.title,
      description: article.metaDescription || article.excerpt,
      images: article.featuredImage ? [article.featuredImage] : [],
    },
  };
}