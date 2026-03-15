// app/api/admin/messages/[id]/unread/route.ts
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";

export async function PATCH(request: NextRequest) {
  const url = new URL(request.url);
  const id = url.pathname.split("/").slice(-2)[0]; // extrahera ID från URL

  try {
    // Hämta unread-värdet från request-body
    const body = await request.json();
    const { unread } = body;

    await connectDB();

    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      { unread },
      { new: true }
    );

    if (!updatedContact) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: updatedContact });
  } catch (error) {
    console.error("PATCH error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}