/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";
import { requireAuth, isAuthError } from "@/lib/auth";

// PUT - Update cron job settings
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const job = await CronJob.findByIdAndUpdate(
      id,
      {
        $set: {
          name: body.name,
          enabled: body.enabled,
          intervalMinutes: body.intervalMinutes,
          "settings.author": body.settings?.author,
          "settings.defaultStatus": body.settings?.defaultStatus,
          "settings.openaiModel": body.settings?.openaiModel,
          "settings.language": body.settings?.language,
        },
      },
      { new: true }
    );

    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, job });
  } catch (error: any) {
    console.error("Error updating cron job:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// DELETE - Delete a cron job
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (isAuthError(auth)) return auth;

  try {
    await connectDB();
    const { id } = await params;
    const job = await CronJob.findByIdAndDelete(id);

    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Cron job deleted" });
  } catch (error: any) {
    console.error("Error deleting cron job:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
