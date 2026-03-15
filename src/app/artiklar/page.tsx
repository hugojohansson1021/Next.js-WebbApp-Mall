// src/app/artiklar/page.tsx

/* eslint-disable */

import Link from 'next/link';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';



interface ArticleCard {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string;
  category: string;
  tags: string[];
  author: string;
  publishedDate: string;
  featured: boolean;
  readingTime: number;
}

async function getArticles(): Promise<ArticleCard[]> {
  try {
    await connectDB();
    
    // Hämta alla publicerade artiklar, sorterat med nyaste först
    const articles = await Article.find({ 
      status: 'published' 
    })
    .sort({ publishedDate: -1, createdAt: -1 })
    .lean() as any[];

    // Konvertera till rätt format
    return articles.map(article => ({
      _id: article._id.toString(),
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      featuredImage: article.featuredImage,
      category: article.category,
      tags: article.tags || [],
      author: article.author,
      publishedDate: article.publishedDate.toISOString(),
      featured: article.featured,
      readingTime: article.readingTime,
    }));
  } catch (error) {
    console.error('Fel vid hämtning av artiklar:', error);
    return [];
  }
}

export default async function ArticlesPage() {
  const articles = await getArticles();

  return (
    <main className="min-h-screen bg-emerald-600">
        <Navbar />
      {/* Hero Section */}
      <div className="bg-gradient-to-t from-emerald-600 to-black mt-22 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Artiklar
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Läs våra senaste artiklar och nyheter.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="bg-emerald-400 text-black px-3 py-1 rounded-full text-sm">
              {articles.length} artiklar tillgängliga
            </span>
            <span className="bg-emerald-400 text-black px-3 py-1 rounded-full text-sm">
              {articles.filter(a => a.featured).length} utvalda artiklar
            </span>
          </div>
        </div>
      </div>
      

      <div className="max-w-6xl mx-auto px-4 py-12">
        {articles.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Inga artiklar ännu</h2>
            <p className="text-gray-600">Artiklar kommer att visas här när de publicerats.</p>
          </div>
        ) : (
          <>
            {/* Utvalda artiklar sektion */}
            {articles.some(a => a.featured) && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  Utvalda artiklar
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articles.filter(article => article.featured).map((article) => (
                    <ArticleCard key={article._id} article={article} featured={true} />
                  ))}
                </div>
              </div>
            )}

            {/* Alla artiklar sektion */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Alla artiklar
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article) => (
                  <ArticleCard key={article._id} article={article} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}

// Artikel-kort komponent
interface ArticleCardProps {
  article: ArticleCard;
  featured?: boolean;
}

function ArticleCard({ article, featured = false }: ArticleCardProps) {
  const publishedDate = new Date(article.publishedDate).toLocaleDateString('sv-SE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <Link href={`/artiklar/${article.slug}`}>
      <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full flex flex-col ${
        featured ? 'ring-0 ' : ''
      }`}>
        {/* Featured Image */}
        {article.featuredImage ? (
          <div className="relative">
            <img 
              src={article.featuredImage} 
              alt={article.title}
              className="w-full h-48 object-cover rounded-t-lg"
            />
            {featured && (
              <div className="absolute top-3 right-3">
                <span className="bg-yellow-500 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">
                  ★ Utvald
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className={`w-full h-48 bg-gradient-to-br from-green-400 to-green-600 rounded-t-lg flex items-center justify-center relative ${
            featured ? '' : ''
          }`}>
            <div className="text-white text-center">
              <svg className="mx-auto h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-sm font-medium">{article.category}</span>
            </div>
            {featured && (
              <div className="absolute top-3 right-3">
                <span className="bg-yellow-500 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">
                  ★ Utvald
                </span>
              </div>
            )}
          </div>
        )}

        {/* Card Content */}
        <div className="p-6 flex-1 flex flex-col">
          {/* Category Badge */}
          <div className="mb-3">
            <span className="inline-block bg-green-200 text-black px-2 py-1 rounded-full text-xs font-medium">
              {article.category}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-gray-600 transition-colors">
            {article.title}
          </h3>

          {/* Excerpt */}
          <p className="text-gray-600 mb-4 flex-1 line-clamp-3">
            {article.excerpt}
          </p>

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-wrap gap-1">
                {article.tags.slice(0, 3).map((tag) => (
                  <span 
                    key={tag}
                    className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs"
                  >
                    #{tag}
                  </span>
                ))}
                {article.tags.length > 3 && (
                  <span className="text-gray-400 text-xs px-1">
                    +{article.tags.length - 3} till
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Meta Info */}
          <div className="mt-auto pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-4">
                <span>{article.author}</span>
                <span>•</span>
                <span>{article.readingTime} min</span>
              </div>
              <time dateTime={article.publishedDate}>
                {publishedDate}
              </time>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

// SEO Metadata
export const metadata = {
  title: 'Artiklar',
  description: 'Läs våra senaste artiklar och nyheter.',
};