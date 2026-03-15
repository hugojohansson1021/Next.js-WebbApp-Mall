// api/admin/messages/route.ts
import { NextResponse } from "next/server";
import { requireAuth, isAuthError } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";

// Hämta alla messages
export async function GET() {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult; // Return 401
  }
  
  const session = authResult;
  console.log('✅ Authenticated user accessing messages:', session.user?.email);

  try {
    await connectDB();
    
    const messages = await Contact.find().sort({ createdAt: -1 });
    
    return NextResponse.json({ 
      success: true,
      messages 
    });
    
  } catch (error) {
    console.error("Messages fetch error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch messages" 
      },
      { status: 500 }
    );
  }
}