// src/models/Article.ts
import { Schema, Document, model, models } from "mongoose";

export interface IArticle extends Document {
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
  publishedDate: Date;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema<IArticle>({
  title: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 200
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 250
  },
  excerpt: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 500
  },
  content: { 
    type: String, 
    required: true 
  },
  featuredImage: { 
    type: String,
    trim: true
  },
  category: { 
    type: String, 
    required: true,
    enum: [
      'Data Breach',
      'Privacy', 
      'OSINT Tools',
      'Security Tips',
      'Identity Protection',
      'Cyber Threats',
      'Digital Forensics',
      'Social Media OSINT'
    ]
  },
  tags: [{ 
    type: String,
    trim: true,
    lowercase: true
  }],
  author: { 
    type: String, 
    required: true,
    trim: true
  },
  metaTitle: { 
    type: String,
    trim: true,
    maxlength: 60
  },
  metaDescription: { 
    type: String,
    trim: true,
    maxlength: 160
  },
  metaKeywords: { 
    type: String,
    trim: true
  },
  publishedDate: { 
    type: Date, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['draft', 'published', 'archived'], 
    default: 'draft' 
  },
  featured: { 
    type: Boolean, 
    default: false 
  },
  readingTime: { 
    type: Number, 
    min: 0,
    default: 0
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  timestamps: true // Detta skapar automatiskt createdAt och updatedAt
});

// Index för bättre prestanda
ArticleSchema.index({ status: 1 });
ArticleSchema.index({ category: 1 });
ArticleSchema.index({ publishedDate: -1 });
ArticleSchema.index({ featured: 1 });
ArticleSchema.index({ tags: 1 });

// Middleware för att uppdatera updatedAt vid varje save
ArticleSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Virtual för att få fullständig URL (om du vill)
ArticleSchema.virtual('url').get(function() {
  return `/articles/${this.slug}`;
});

// Statisk metod för att hitta publicerade artiklar
ArticleSchema.statics.findPublished = function() {
  return this.find({ status: 'published' }).sort({ publishedDate: -1 });
};

// Statisk metod för att hitta utvalda artiklar
ArticleSchema.statics.findFeatured = function() {
  return this.find({ status: 'published', featured: true }).sort({ publishedDate: -1 });
};

// Instance metod för att kontrollera om artikel är publicerad
ArticleSchema.methods.isPublished = function() {
  return this.status === 'published';
};

const Article = models.Article || model<IArticle>("Article", ArticleSchema, "artiklar");
export default Article;