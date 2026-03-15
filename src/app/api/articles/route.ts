// src/app/api/articles/route.ts

/* eslint-disable */

import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';

/* eslint-disable @typescript-eslint/no-unused-vars
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

export async function GET(request: NextRequest) {
  try {
    // Anslut till databas
    await connectDB();arguments

    // Hämta query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');

    // Bygg filter objekt
    let filter: any = {};

    if (status) {
      filter.status = status;
    }

    if (category) {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Beräkna skip för paginering
    const skip = (page - 1) * limit;

    // Hämta artiklar med paginering
    const articles = await Article
      .find(filter)
      .sort({ publishedDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(); // Använd lean() för bättre prestanda

    // Räkna totalt antal artiklar
    const totalArticles = await Article.countDocuments(filter);
    const totalPages = Math.ceil(totalArticles / limit);

    // Hämta kategorier och statistik
    const categories = await Article.distinct('category');
    const statusStats = await Article.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      articles,
      pagination: {
        currentPage: page,
        totalPages,
        totalArticles,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      metadata: {
        categories,
        statusStats: statusStats.reduce((acc: any, stat: any) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      }
    });

  } catch (error: any) {
    console.error('Fel vid hämtning av artiklar:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Serverfel vid hämtning av artiklar' 
      },
      { status: 500 }
    );
  }
}