// lib/auth.ts
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/authOptions"; // ← Importera från ny fil

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return NextResponse.json(
      { 
        success: false,
        error: "Unauthorized - Authentication required" 
      },
      { status: 401 }
    );
  }
  
  return session;
}

export function isAuthError(result: any): result is NextResponse {
  return result instanceof NextResponse;
}