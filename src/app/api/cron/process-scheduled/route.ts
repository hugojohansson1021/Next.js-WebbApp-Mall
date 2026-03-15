/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";

// Vercel Pro: 300s timeout for cron jobs
// Each article generation takes ~30-60s (OpenAI + DALL-E + Blob upload)
// Process max 4 per run to stay safely within 300s
const MAX_PER_RUN = 4;

// This endpoint is called by Vercel Cron daily
// It finds all scheduled suggestions that are due and triggers article generation

export const maxDuration = 300;

export async function GET(request: NextRequest) {
  // Verify cron secret (Vercel sends this header)
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const now = new Date();

    // Find all jobs with scheduled suggestions that are due
    const jobs = await CronJob.find({
      "articleSuggestions.status": "scheduled",
      "articleSuggestions.scheduledFor": { $lte: now },
    });

    let processed = 0;
    let failed = 0;
    let skipped = 0;

    // Collect all due suggestions across all jobs, sorted by scheduledFor (oldest first)
    const allDue: { job: any; suggestion: any }[] = [];
    for (const job of jobs) {
      const dueSuggestions = job.articleSuggestions.filter(
        (s: any) => s.status === "scheduled" && s.scheduledFor && new Date(s.scheduledFor) <= now
      );
      for (const suggestion of dueSuggestions) {
        allDue.push({ job, suggestion });
      }
    }

    // Sort by scheduledFor ascending (oldest/most overdue first)
    allDue.sort((a, b) =>
      new Date(a.suggestion.scheduledFor).getTime() - new Date(b.suggestion.scheduledFor).getTime()
    );

    // Process up to MAX_PER_RUN to stay within 300s timeout
    const toProcess = allDue.slice(0, MAX_PER_RUN);
    skipped = Math.max(0, allDue.length - MAX_PER_RUN);

    for (const { job, suggestion } of toProcess) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://example.com";
        const res = await fetch(`${baseUrl}/api/admin/cron-jobs/${job._id}/run`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-cron-secret": cronSecret || "",
          },
          body: JSON.stringify({ suggestionId: suggestion._id.toString() }),
        });

        if (res.ok) {
          processed++;
        } else {
          failed++;
          console.error(`Failed to process suggestion ${suggestion._id}:`, await res.text());
        }
      } catch (err) {
        failed++;
        console.error(`Error processing suggestion ${suggestion._id}:`, err);

        // Mark as failed directly if request fails
        suggestion.status = "failed";
        suggestion.error = "Cron processing failed";
        job.runHistory.push({
          runAt: new Date(),
          status: "failed",
          message: `Schemalagd korning misslyckades: ${(err as Error).message}`,
        });
        await job.save();
      }
    }

    return NextResponse.json({
      success: true,
      processed,
      failed,
      skipped,
      message: `Processed ${processed}, failed ${failed}${skipped > 0 ? `, ${skipped} skipped (will run tomorrow)` : ""}`,
    });
  } catch (error: any) {
    console.error("Cron processing error:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
