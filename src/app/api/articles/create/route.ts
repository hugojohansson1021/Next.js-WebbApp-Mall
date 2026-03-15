// src/app/api/articles/create/route.ts

/* eslint-disable */

import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';

/* eslint-disable @typescript-eslint/no-unused-vars
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

export async function POST(request: NextRequest) {
  try {
    // Anslut till databas
    await connectDB();

    // Hämta data från request body
    const body = await request.json();

    // Validera att obligatoriska fält finns
    const requiredFields = ['title', 'excerpt', 'content', 'category', 'author'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Saknade obligatoriska fält: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Kontrollera om slug redan finns
    if (body.slug) {
      const existingArticle = await Article.findOne({ slug: body.slug });
      if (existingArticle) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'En artikel med denna slug finns redan' 
          },
          { status: 409 }
        );
      }
    }

    // Skapa ny artikel
    const newArticle = new Article({
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt,
      content: body.content,
      featuredImage: body.featuredImage || '',
      category: body.category,
      tags: body.tags || [],
      author: body.author,
      metaTitle: body.metaTitle || '',
      metaDescription: body.metaDescription || '',
      metaKeywords: body.metaKeywords || '',
      publishedDate: new Date(body.publishedDate),
      status: body.status || 'draft',
      featured: body.featured || false,
      readingTime: body.readingTime || 0
    });

    // Spara artikel
    const savedArticle = await newArticle.save();

    return NextResponse.json(
      { 
        success: true, 
        message: 'Artikel skapad framgångsrikt',
        article: savedArticle
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Fel vid skapande av artikel:', error);
    
    // Hantera MongoDB validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Valideringsfel',
          details: validationErrors
        },
        { status: 400 }
      );
    }

    // Hantera duplicate key error (unik slug)
    if (error.code === 11000) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'En artikel med denna slug finns redan' 
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Serverfel vid skapande av artikel' 
      },
      { status: 500 }
    );
  }
}