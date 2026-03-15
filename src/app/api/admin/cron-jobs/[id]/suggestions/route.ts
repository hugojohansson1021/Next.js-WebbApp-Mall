/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";
import { requireAuth, isAuthError } from "@/lib/auth";

// POST - Add an article suggestion to a cron job
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    if (!body.prompt || !body.category) {
      return NextResponse.json(
        { success: false, error: "Prompt and category are required" },
        { status: 400 }
      );
    }

    const job = await CronJob.findByIdAndUpdate(
      id,
      {
        $push: {
          articleSuggestions: {
            prompt: body.prompt,
            keyword: body.keyword || "",
            category: body.category,
            status: body.scheduledFor ? "scheduled" : "pending",
            scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : undefined,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, job });
  } catch (error: any) {
    console.error("Error adding suggestion:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// DELETE - Remove an article suggestion
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const { id } = await params;
    const { suggestionId } = await request.json();

    const job = await CronJob.findByIdAndUpdate(
      id,
      { $pull: { articleSuggestions: { _id: suggestionId } } },
      { new: true }
    );

    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, job });
  } catch (error: any) {
    console.error("Error removing suggestion:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
