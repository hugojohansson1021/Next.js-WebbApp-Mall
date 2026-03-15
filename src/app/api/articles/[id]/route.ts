// src/app/api/articles/[id]/route.ts

/* eslint-disable */

import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import mongoose from 'mongoose';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    // Hitta artikel antingen med MongoDB _id eller slug
    let article;
    
    if (mongoose.Types.ObjectId.isValid(id)) {
      // Sök med MongoDB ObjectId
      article = await Article.findById(id);
    } else {
      // Sök med slug
      article = await Article.findOne({ slug: id });
    }

    if (!article) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Artikel hittades inte' 
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      article
    });

  } catch (error: any) {
    console.error('Fel vid hämtning av artikel:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Serverfel vid hämtning av artikel' 
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();

    // Hitta och uppdatera artikel
    let article;
    
    if (mongoose.Types.ObjectId.isValid(id)) {
      article = await Article.findByIdAndUpdate(
        id,
        {
          ...body,
          updatedAt: new Date()
        },
        { 
          new: true, // Returnera den uppdaterade artikeln
          runValidators: true // Kör schema validering
        }
      );
    } else {
      article = await Article.findOneAndUpdate(
        { slug: id },
        {
          ...body,
          updatedAt: new Date()
        },
        { 
          new: true,
          runValidators: true
        }
      );
    }

    if (!article) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Artikel hittades inte' 
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Artikel uppdaterad framgångsrikt',
      article
    });

  } catch (error: any) {
    console.error('Fel vid uppdatering av artikel:', error);
    
    // Hantera validation errors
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

    // Hantera duplicate key error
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
        error: 'Serverfel vid uppdatering av artikel' 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    // Hitta och ta bort artikel
    let article;
    
    if (mongoose.Types.ObjectId.isValid(id)) {
      article = await Article.findByIdAndDelete(id);
    } else {
      article = await Article.findOneAndDelete({ slug: id });
    }

    if (!article) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Artikel hittades inte' 
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Artikel raderad framgångsrikt',
      article
    });

  } catch (error: any) {
    console.error('Fel vid radering av artikel:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Serverfel vid radering av artikel' 
      },
      { status: 500 }
    );
  }
}