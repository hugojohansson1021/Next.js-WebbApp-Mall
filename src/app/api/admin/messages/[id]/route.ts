// app/api/admin/messages/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await connectDB();
    const message = await Contact.findById(id);
    if (!message) return NextResponse.json({ error: "Message not found" }, { status: 404 });
    return NextResponse.json({ message }, { status: 200 });
  } catch (error) {
    console.error("GET message error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await connectDB();
    const result = await Contact.findByIdAndDelete(id);
    if (!result) return NextResponse.json({ error: "Message not found" }, { status: 404 });
    return NextResponse.json({ success: true, message: "Message deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE message error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
