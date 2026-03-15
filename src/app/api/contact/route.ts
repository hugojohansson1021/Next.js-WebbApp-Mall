// /app/api/contact/route.ts
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Contact from '@/models/Contact';

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    await connectDB();

    await Contact.create({
      name,
      email,
      message,
      createdAt: new Date(),
      unread: true,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API contact error:', error);
    return NextResponse.json({ error: 'Failed to save message.' }, { status: 500 });
  }
}