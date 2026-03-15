/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";
import { requireAuth, isAuthError } from "@/lib/auth";

// GET - Fetch all cron jobs
export async function GET() {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const jobs = await CronJob.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, jobs });
  } catch (error: any) {
    console.error("Error fetching cron jobs:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// POST - Create a new cron job
export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const body = await request.json();

    const job = new CronJob({
      name: body.name || "Automatiska artiklar",
      type: "auto-articles",
      enabled: false,
      intervalMinutes: body.intervalMinutes || 1440,
      settings: {
        author: body.settings?.author || "AI Redaktion",
        defaultStatus: body.settings?.defaultStatus || "draft",
        openaiModel: body.settings?.openaiModel || "gpt-4o",
        language: body.settings?.language || "sv",
      },
      articleSuggestions: [],
      runHistory: [],
    });

    await job.save();
    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating cron job:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
