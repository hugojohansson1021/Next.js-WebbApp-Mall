/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";
import { requireAuth, isAuthError } from "@/lib/auth";

// POST - Schedule all pending suggestions with interval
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
    const { intervalDays, startDate } = body;

    if (!intervalDays || intervalDays < 1) {
      return NextResponse.json(
        { success: false, error: "intervalDays must be at least 1" },
        { status: 400 }
      );
    }

    const job = await CronJob.findById(id);
    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    const start = startDate ? new Date(startDate) : new Date();
    // Set to 09:00 on the start date
    start.setHours(9, 0, 0, 0);

    let dayOffset = 0;
    let scheduled = 0;

    for (const suggestion of job.articleSuggestions) {
      if (suggestion.status === "pending" || suggestion.status === "scheduled") {
        const scheduleDate = new Date(start);
        scheduleDate.setDate(scheduleDate.getDate() + dayOffset);
        suggestion.scheduledFor = scheduleDate;
        suggestion.status = "scheduled";
        dayOffset += intervalDays;
        scheduled++;
      }
    }

    await job.save();

    return NextResponse.json({
      success: true,
      scheduled,
      job,
      message: `${scheduled} forslag schemalagda med ${intervalDays} dagars mellanrum`,
    });
  } catch (error: any) {
    console.error("Error scheduling suggestions:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// DELETE - Remove schedule from all suggestions (back to pending)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const { id } = await params;

    const job = await CronJob.findById(id);
    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    for (const suggestion of job.articleSuggestions) {
      if (suggestion.status === "scheduled") {
        suggestion.status = "pending";
        suggestion.scheduledFor = undefined;
      }
    }

    await job.save();
    return NextResponse.json({ success: true, job });
  } catch (error: any) {
    console.error("Error clearing schedule:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
