// src/app/admin/articles/page.tsx
/* eslint-disable */
"use client";

/* eslint-disable @typescript-eslint/no-unused-vars
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect, useMemo } from 'react';
import { Calendar, FileText, Globe, Tag, User, Eye, EyeOff, Edit, Trash2, Plus, Search } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';

interface ArticleFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: string;
  tags: string[];
  author: string;
  metaTitle: string; 
  metaDescription: string;
  metaKeywords: string;
  publishedDate: string;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  readingTime: number;
}

interface Article extends ArticleFormData {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

function ArticleTable({ articles, searchQuery, startEdit, deleteArticle }: {
  articles: Article[];
  searchQuery: string;
  startEdit: (a: Article) => void;
  deleteArticle: (a: Article) => void;
}) {
  const q = searchQuery.toLowerCase();
  const filtered = q
    ? articles.filter((a) =>
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      )
    : articles;

  if (filtered.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 text-sm">
        Inga artiklar matchar &quot;{searchQuery}&quot;
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {searchQuery && (
        <div className="px-6 py-2 bg-gray-50 border-b text-xs text-gray-500">
          Visar {filtered.length} av {articles.length} artiklar
        </div>
      )}
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Artikel</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Författare</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Datum</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Åtgärder</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filtered.map((article) => (
            <tr key={article._id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div>
                  <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                    {article.title}
                    {article.featured && (
                      <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Utvald</span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">/{article.slug}</div>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  article.status === 'published'
                    ? 'bg-green-100 text-green-800'
                    : article.status === 'draft'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {article.status === 'published' ? 'Publicerad' :
                   article.status === 'draft' ? 'Utkast' : 'Arkiverad'}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-900">{article.category}</td>
              <td className="px-6 py-4 text-sm text-gray-900">{article.author}</td>
              <td className="px-6 py-4 text-sm text-gray-900">
                {new Date(article.publishedDate).toLocaleDateString('sv-SE')}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => startEdit(article)} className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded" title="Redigera">
                    <Edit size={16} />
                  </button>
                  <a href={`/artiklar/${article.slug}`} target="_blank" className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded" title="Visa">
                    <Eye size={16} />
                  </a>
                  <button onClick={() => deleteArticle(article)} className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded" title="Ta bort">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [formData, setFormData] = useState<ArticleFormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    category: '',
    tags: [],
    author: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    publishedDate: new Date().toISOString().split('T')[0],
    status: 'draft',
    featured: false,
    readingTime: 0
  });

  const [tagInput, setTagInput] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const categories = [
    'Data Breach',
    'Privacy',
    'OSINT Tools',
    'Security Tips',
    'Identity Protection',
    'Cyber Threats',
    'Digital Forensics',
    'Social Media OSINT'
  ];

  // Hämta alla artiklar
  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/articles?limit=100');
      const result = await response.json();

      if (result.success) {
        setArticles(result.articles);
      }
    } catch (error) {
      console.error('Fel vid hämtning av artiklar:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Återställ formulär
  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featuredImage: '',
      category: '',
      tags: [],
      author: '',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      publishedDate: new Date().toISOString().split('T')[0],
      status: 'draft',
      featured: false,
      readingTime: 0
    });
    setTagInput('');
    setSaveMessage(null);
    setEditingArticle(null);
    setIsCreating(false);
  };

  // Starta redigering
  const startEdit = (article: Article) => {
    setFormData({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      featuredImage: article.featuredImage,
      category: article.category,
      tags: article.tags,
      author: article.author,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      metaKeywords: article.metaKeywords,
      publishedDate: article.publishedDate.split('T')[0],
      status: article.status,
      featured: article.featured,
      readingTime: article.readingTime,
    });
    setEditingArticle(article);
    setIsCreating(false);
  };

  // Starta skapa ny
  const startCreate = () => {
    resetForm();
    setIsCreating(true);
    setEditingArticle(null);
  };

  // Input hantering
  const handleInputChange = (field: keyof ArticleFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-generate slug from title
    if (field === 'title') {
      const slug = value.toLowerCase()
        .replace(/[åä]/g, 'a')
        .replace(/ö/g, 'o')
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim();
      setFormData(prev => ({ ...prev, slug }));
    }

    // Estimate reading time
    if (field === 'content') {
      const wordCount = value.split(' ').filter((word: string) => word.length > 0).length;
      const readingTime = Math.ceil(wordCount / 200);
      setFormData(prev => ({ ...prev, readingTime }));
    }
  };

  // Tag hantering
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  // Spara artikel
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSaveMessage(null);

    try {
      const url = editingArticle 
        ? `/api/articles/${editingArticle._id}` 
        : '/api/articles/create';
      
      const method = editingArticle ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setSaveMessage({
          type: 'success',
          text: `Artikel "${formData.title}" har ${editingArticle ? 'uppdaterats' : 'skapats'} framgångsrikt!`
        });
        
        // Uppdatera artikellistan
        await fetchArticles();
        
        // Återgå till lista efter sparning
        setTimeout(() => {
          resetForm();
        }, 2000);
      } else {
        setSaveMessage({
          type: 'error',
          text: result.error || 'Ett fel uppstod vid sparande av artikeln'
        });
      }
    } catch (error) {
      console.error('Fel vid sparande:', error);
      setSaveMessage({
        type: 'error',
        text: 'Nätverksfel - kunde inte spara artikeln'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Ta bort artikel
  const deleteArticle = async (article: Article) => {
    if (!confirm(`Är du säker på att du vill ta bort artikeln "${article.title}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/articles/${article._id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        setSaveMessage({
          type: 'success',
          text: `Artikel "${article.title}" har tagits bort.`
        });
        await fetchArticles();
        
        // Om vi redigerade den artikel som togs bort, återgå till lista
        if (editingArticle?._id === article._id) {
          resetForm();
        }
      } else {
        setSaveMessage({
          type: 'error',
          text: result.error || 'Ett fel uppstod vid borttagning av artikeln'
        });
      }
    } catch (error) {
      console.error('Fel vid borttagning:', error);
      setSaveMessage({
        type: 'error',
        text: 'Nätverksfel - kunde inte ta bort artikeln'
      });
    }
  };

  // Om vi visar formulär
  if (isCreating || editingArticle) {
    return (
      <main className="min-h-screen bg-gray-50 text-black flex flex-col py-10 px-4">
        <div className="max-w-4xl mx-auto w-full">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                {editingArticle ? 'Redigera artikel' : 'Skapa ny artikel'}
              </h1>
              {editingArticle && (
                <p className="text-gray-600 mt-1">ID: {editingArticle._id}</p>
              )}
            </div>
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              ← Tillbaka till lista
            </button>
          </div>

          {/* Success/Error Messages */}
          {saveMessage && (
            <div className={`mb-6 p-4 rounded-lg ${
              saveMessage.type === 'success' 
                ? 'bg-green-100 border border-green-200 text-green-800' 
                : 'bg-red-100 border border-red-200 text-red-800'
            }`}>
              <div className="flex items-center gap-2">
                {saveMessage.type === 'success' ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                <span className="font-medium">{saveMessage.text}</span>
              </div>
            </div>
          )}

          {/* Formulär */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FileText size={16} className="inline mr-2" />
                    Artikeltitel (H1) *
                    <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">H1</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ange artikeltitel (detta blir H1-taggen)..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Globe size={16} className="inline mr-2" />
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => handleInputChange('slug', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="automatiskt-genererad-slug"
                  />
                </div>
              </div>

              {/* Author and Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User size={16} className="inline mr-2" />
                    Författare *
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => handleInputChange('author', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Författarens namn"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-2" />
                    Publiceringsdatum
                  </label>
                  <input
                    type="date"
                    value={formData.publishedDate}
                    onChange={(e) => handleInputChange('publishedDate', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Category and Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Välj kategori...</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="draft">Utkast</option>
                    <option value="published">Publicerad</option>
                    <option value="archived">Arkiverad</option>
                  </select>
                </div>

                <div className="flex items-center pt-8">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => handleInputChange('featured', e.target.checked)}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">Utvald artikel</span>
                  </label>
                </div>
              </div>

              {/* Featured Image - NYA KOMPONENTEN */}
              <ImageUploader
                currentImageUrl={formData.featuredImage}
                onImageChange={(url) => handleInputChange('featuredImage', url)}
                label="Huvudbild"
              />

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sammanfattning/Ingress *
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => handleInputChange('excerpt', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="En kort beskrivning av artikeln som visas i artikellistor..."
                  required
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Tag size={16} className="inline mr-2" />
                  Taggar
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Lägg till tagg..."
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Lägg till
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map(tag => (
                    <span
                      key={tag}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Artikelinnehåll (HTML stöds) *
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">HTML</span>
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  rows={15}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="Skriv artikelinnehållet här... Du kan använda HTML-taggar"
                  required
                />
                <div className="text-sm text-gray-600 mt-2">
                  Beräknad lästid: {formData.readingTime} minuter
                </div>
              </div>

              {/* SEO Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">SEO Inställningar</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Title (SEO Titel)
                    </label>
                    <input
                      type="text"
                      value={formData.metaTitle}
                      onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                      maxLength={60}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="SEO-titel för sökmotorer (max 60 tecken)..."
                    />
                    <div className="text-sm text-gray-600 mt-1">
                      {formData.metaTitle.length}/60 tecken
                      <span className="ml-2 text-xs text-gray-500">
                        (Lämna tom för att använda artikeltiteln)
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Description
                    </label>
                    <textarea
                      value={formData.metaDescription}
                      onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                      rows={2}
                      maxLength={160}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Beskrivning för sökmotorer (max 160 tecken)..."
                    />
                    <div className="text-sm text-gray-600 mt-1">
                      {formData.metaDescription.length}/160 tecken
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Keywords (kommaseparerade)
                    </label>
                    <input
                      type="text"
                      value={formData.metaKeywords}
                      onChange={(e) => handleInputChange('metaKeywords', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="osint, dataskydd, integritet, säkerhet"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      OBS: Meta keywords används inte längre av Google, men kan vara användbara för andra sökmotorer
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isLoading}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                  {editingArticle ? 'Uppdatera artikel' : 'Skapa artikel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    );
  }

  // Visa artikellista (ingen ändring här)
  return (
    <main className="min-h-screen rounded-lg bg-gray-50 text-black flex flex-col py-10 px-4">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-gray-800">Artiklar/ Blogginlägg</h1>
          <button
            onClick={startCreate}
            className="flex items-center gap-2 px-6 py-3 bg-green-400 text-white rounded-lg hover:bg-green-700 transition-colors shrink-0"
          >
            <Plus size={20} />
            Skapa ny artikel
          </button>
        </div>

        {/* Sökfält */}
        <div className="mb-6 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Sök på titel, slug, kategori eller författare..."
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
              Rensa
            </button>
          )}
        </div>

        {/* Success/Error Messages */}
        {saveMessage && (
          <div className={`mb-6 p-4 rounded-lg ${
            saveMessage.type === 'success' 
              ? 'bg-green-100 border border-green-200 text-green-800' 
              : 'bg-red-100 border border-red-200 text-red-800'
          }`}>
            <span className="font-medium">{saveMessage.text}</span>
          </div>
        )}

        {/* Artikellista */}
        <div className=" rounded-lg shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Laddar artiklar...</p>
            </div>
          ) : articles.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600">Inga artiklar hittades.</p>
              <button
                onClick={startCreate}
                className="mt-4 px-4 py-2 ml-5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Skapa första artikel
              </button>
            </div>
          ) : (
            <ArticleTable
              articles={articles}
              searchQuery={searchQuery}
              startEdit={startEdit}
              deleteArticle={deleteArticle}
            />
          )}
        </div>
      </div>
    </main>
  );
}