/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Clock,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
  Send,
  History,
  Settings2,
  FileText,
  Search,
  RotateCcw,
  Calendar,
  ChevronDown,
  BarChart3,
} from "lucide-react";

interface ArticleSuggestion {
  _id: string;
  prompt: string;
  keyword?: string;
  category: string;
  status: "pending" | "scheduled" | "generating" | "completed" | "failed";
  scheduledFor?: string;
  generatedArticleId?: string;
  usedKeyword?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
}

interface RunHistory {
  runAt: string;
  status: "success" | "failed";
  message: string;
  articleId?: string;
}

interface CronJobData {
  _id: string;
  name: string;
  type: string;
  enabled: boolean;
  intervalMinutes: number;
  lastRun?: string;
  articleSuggestions: ArticleSuggestion[];
  settings: {
    author: string;
    defaultStatus: "draft" | "published";
    openaiModel: string;
    language: string;
  };
  runHistory: RunHistory[];
  createdAt: string;
}

const categories = [
  "Data Breach",
  "Privacy",
  "OSINT Tools",
  "Security Tips",
  "Identity Protection",
  "Cyber Threats",
  "Digital Forensics",
  "Social Media OSINT",
];

// --- Bar Chart Component ---
function MonthlyChart({ suggestions }: { suggestions: ArticleSuggestion[] }) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const chartData = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().split("T")[0];

    // Build a map of all dates that have data
    const dateMap = new Map<string, { scheduled: number; completed: number }>();

    // Count all scheduled suggestions by their scheduledFor date
    for (const s of suggestions) {
      if (s.status === "scheduled" && s.scheduledFor) {
        const key = new Date(s.scheduledFor).toISOString().split("T")[0];
        const entry = dateMap.get(key) || { scheduled: 0, completed: 0 };
        entry.scheduled++;
        dateMap.set(key, entry);
      }
      // Count completed suggestions by their completedAt date
      if (s.status === "completed" && s.completedAt) {
        const key = new Date(s.completedAt).toISOString().split("T")[0];
        const entry = dateMap.get(key) || { scheduled: 0, completed: 0 };
        entry.completed++;
        dateMap.set(key, entry);
      }
    }

    // Build a continuous range: 30 days back to 30 days forward
    const days: { date: string; label: string; scheduled: number; completed: number }[] = [];
    for (let i = -30; i <= 30; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      const dateKey = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("sv-SE", { day: "numeric", month: "short" });
      const entry = dateMap.get(dateKey) || { scheduled: 0, completed: 0 };
      days.push({ date: dateKey, label, ...entry });
    }

    // Filter to show only the relevant window (days with data + neighbors for context)
    const withDataIndices = new Set<number>();
    days.forEach((d, i) => {
      if (d.scheduled > 0 || d.completed > 0) {
        // Add the day and its neighbors
        if (i > 0) withDataIndices.add(i - 1);
        withDataIndices.add(i);
        if (i < days.length - 1) withDataIndices.add(i + 1);
      }
    });

    // Always include today
    const todayIdx = days.findIndex((d) => d.date === todayKey);
    if (todayIdx >= 0) {
      if (todayIdx > 0) withDataIndices.add(todayIdx - 1);
      withDataIndices.add(todayIdx);
      if (todayIdx < days.length - 1) withDataIndices.add(todayIdx + 1);
    }

    if (withDataIndices.size === 0) return days.slice(30, 44); // Show next 14 days if no data

    // Return a contiguous range from min to max index
    const sortedIndices = [...withDataIndices].sort((a, b) => a - b);
    const minIdx = Math.max(0, sortedIndices[0] - 1);
    const maxIdx = Math.min(days.length - 1, sortedIndices[sortedIndices.length - 1] + 1);
    return days.slice(minIdx, maxIdx + 1);
  }, [suggestions]);

  const maxVal = Math.max(1, ...chartData.map((d) => d.scheduled + d.completed));
  const hasData = chartData.some((d) => d.scheduled > 0 || d.completed > 0);

  const totalScheduled = suggestions.filter((s) => s.status === "scheduled").length;
  const totalCompleted = suggestions.filter((s) => s.status === "completed").length;

  const displayDays = chartData;
  const hoveredDayData = displayDays.find((d) => d.date === hoveredDay);
  const showHoverInfo = hoveredDayData && (hoveredDayData.scheduled > 0 || hoveredDayData.completed > 0);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6 overflow-visible">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <BarChart3 size={15} className="text-emerald-600" />
          Artikeloversikt
        </h3>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-violet-500" />
            Schemalagda ({totalScheduled})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Publicerade ({totalCompleted})
          </span>
        </div>
      </div>
      {!hasData ? (
        <div className="flex items-center justify-center h-28 text-gray-400 text-sm">
          Inga artiklar schemalagda eller publicerade annu
        </div>
      ) : (
        <>
        <div className="flex items-end gap-1 h-28 pb-1" onMouseLeave={() => setHoveredDay(null)}>
          {displayDays.map((day) => {
            const scheduledH = maxVal > 0 ? (day.scheduled / maxVal) * 100 : 0;
            const completedH = maxVal > 0 ? (day.completed / maxVal) * 100 : 0;
            const isToday = day.date === new Date().toISOString().split("T")[0];
            const isHovered = hoveredDay === day.date;

            return (
              <div
                key={day.date}
                className="flex flex-col items-center gap-0.5 min-w-[36px] flex-1 cursor-pointer"
                onMouseEnter={() => setHoveredDay(day.date)}
              >
                <div className={`flex items-end gap-px w-full h-20 transition-opacity ${hoveredDay && !isHovered ? "opacity-40" : "opacity-100"}`}>
                  {day.scheduled > 0 && (
                    <div className="flex-1 bg-violet-400 rounded-t-sm transition-all" style={{ height: `${Math.max(scheduledH, 15)}%` }} />
                  )}
                  {day.completed > 0 && (
                    <div className="flex-1 bg-emerald-400 rounded-t-sm transition-all" style={{ height: `${Math.max(completedH, 15)}%` }} />
                  )}
                  {day.scheduled === 0 && day.completed === 0 && (
                    <div className="flex-1 bg-gray-100 rounded-t-sm" style={{ height: "4%" }} />
                  )}
                </div>
                <span className={`text-[9px] leading-none ${isToday ? "font-bold text-emerald-700" : isHovered ? "font-medium text-gray-700" : "text-gray-400"}`}>
                  {isToday ? "idag" : day.label.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
        {/* Hover info bar — rendered below chart, never clipped */}
        {showHoverInfo && hoveredDayData && (
          <div className="mt-2 flex items-center gap-4 px-3 py-2 bg-gray-50 rounded-lg text-xs text-gray-700 transition-all">
            <span className="font-semibold">{hoveredDayData.label}</span>
            {hoveredDayData.scheduled > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-violet-400 inline-block" />
                {hoveredDayData.scheduled} schemalagda
              </span>
            )}
            {hoveredDayData.completed > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-emerald-400 inline-block" />
                {hoveredDayData.completed} publicerade
              </span>
            )}
          </div>
        )}
        </>
      )}
    </div>
  );
}

export default function CronJobsPage() {
  const [jobs, setJobs] = useState<CronJobData[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningIds, setRunningIds] = useState<Set<string>>(new Set());
  const [showHistory, setShowHistory] = useState<string | null>(null);
  const [editingSettings, setEditingSettings] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "scheduled" | "completed" | "failed">("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // New suggestion form
  const [newPrompt, setNewPrompt] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newCategory, setNewCategory] = useState(categories[0]);
  const [newScheduledFor, setNewScheduledFor] = useState("");
  const [addingSuggestion, setAddingSuggestion] = useState<string | null>(null);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    author: "",
    defaultStatus: "draft" as "draft" | "published",
    openaiModel: "gpt-4o",
    language: "sv",
    intervalMinutes: 1440,
  });

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/cron-jobs");
      const data = await res.json();
      if (data.success) {
        if (data.jobs.length === 0) {
          const createRes = await fetch("/api/admin/cron-jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Automatiska artiklar" }),
          });
          const createData = await createRes.json();
          if (createData.success) setJobs([createData.job]);
        } else {
          setJobs(data.jobs);
        }
      }
    } catch (_err) {
      console.error("Failed to fetch cron jobs:", _err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const deleteJob = async (id: string) => {
    if (!confirm("Vill du ta bort detta cron-jobb?")) return;
    try {
      const res = await fetch(`/api/admin/cron-jobs/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch (_err) { console.error("Failed to delete:", _err); }
  };

  const addSuggestion = async (jobId: string, publishNow: boolean = false) => {
    if (!newPrompt.trim()) return;
    if (!publishNow && !newScheduledFor) return;
    setAddingSuggestion(jobId);
    try {
      const res = await fetch(`/api/admin/cron-jobs/${jobId}/suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: newPrompt,
          keyword: newKeyword,
          category: newCategory,
          scheduledFor: publishNow ? new Date().toISOString() : new Date(newScheduledFor + "T09:00:00").toISOString(),
          publishNow,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setJobs((prev) => prev.map((j) => (j._id === jobId ? data.job : j)));
        setNewPrompt("");
        setNewKeyword("");
        setNewScheduledFor("");
        setTimeout(() => promptInputRef.current?.focus(), 50);

        if (publishNow) {
          const suggestion = data.job.articleSuggestions[data.job.articleSuggestions.length - 1];
          if (suggestion) {
            await runSuggestion(jobId, suggestion._id);
          }
        }
      }
    } catch (_err) { console.error("Failed to add:", _err); }
    finally { setAddingSuggestion(null); }
  };

  const removeSuggestion = async (jobId: string, suggestionId: string) => {
    try {
      const res = await fetch(`/api/admin/cron-jobs/${jobId}/suggestions`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestionId }),
      });
      const data = await res.json();
      if (data.success) setJobs((prev) => prev.map((j) => (j._id === jobId ? data.job : j)));
    } catch (_err) { console.error("Failed to remove:", _err); }
  };

  const runSuggestion = async (jobId: string, suggestionId: string) => {
    const key = `${jobId}-${suggestionId}`;
    setRunningIds((prev) => new Set(prev).add(key));
    try {
      await fetch(`/api/admin/cron-jobs/${jobId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestionId }),
      });
      await fetchJobs();
    } catch (_err) { console.error("Failed to run:", _err); }
    finally {
      setRunningIds((prev) => { const n = new Set(prev); n.delete(key); return n; });
    }
  };

  const saveSettings = async (job: CronJobData) => {
    try {
      const res = await fetch(`/api/admin/cron-jobs/${job._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...job, intervalMinutes: settingsForm.intervalMinutes,
          settings: { author: settingsForm.author, defaultStatus: settingsForm.defaultStatus, openaiModel: settingsForm.openaiModel, language: settingsForm.language },
        }),
      });
      const data = await res.json();
      if (data.success) { setJobs((prev) => prev.map((j) => (j._id === job._id ? data.job : j))); setEditingSettings(null); }
    } catch (_err) { console.error("Failed to save:", _err); }
  };

  const openSettings = (job: CronJobData) => {
    setSettingsForm({ author: job.settings.author, defaultStatus: job.settings.defaultStatus, openaiModel: job.settings.openaiModel, language: job.settings.language, intervalMinutes: job.intervalMinutes });
    setEditingSettings(job._id);
  };

  const getFiltered = (suggestions: ArticleSuggestion[]) => {
    if (filter === "all") return suggestions;
    return suggestions.filter((s) => s.status === filter);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: "numeric" });
  };

  const formatShortDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("sv-SE", { day: "numeric", month: "short" });
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { bg: string; text: string; label: string }> = {
      pending: { bg: "bg-amber-50 border-amber-200", text: "text-amber-700", label: "Vantar" },
      scheduled: { bg: "bg-violet-50 border-violet-200", text: "text-violet-700", label: "Schemalagd" },
      generating: { bg: "bg-blue-50 border-blue-200", text: "text-blue-700", label: "Genererar..." },
      completed: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-700", label: "Publicerad" },
      failed: { bg: "bg-red-50 border-red-200", text: "text-red-700", label: "Misslyckad" },
    };
    const s = map[status] || map.pending;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${s.bg} ${s.text}`}>
        {status === "completed" && <CheckCircle2 size={10} />}
        {status === "failed" && <XCircle size={10} />}
        {status === "generating" && <Loader2 size={10} className="animate-spin" />}
        {status === "scheduled" && <Calendar size={10} />}
        {s.label}
      </span>
    );
  };

  // Collect all suggestions across jobs for the chart
  const allSuggestions = useMemo(() => jobs.flatMap((j) => j.articleSuggestions), [jobs]);

  if (loading) {
    return <div className="p-6 flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="text-emerald-600" size={26} />
          AI-Artiklar
        </h1>
        <p className="text-gray-500 mt-1 text-sm">Skapa och schemalägg AI-genererade artiklar med SEO-optimering</p>
      </div>

      {/* Bar chart */}
      <MonthlyChart suggestions={allSuggestions} />

      {jobs.map((job) => {
        const scheduledCount = job.articleSuggestions.filter((s) => s.status === "scheduled").length;
        const completedCount = job.articleSuggestions.filter((s) => s.status === "completed").length;
        const failedCount = job.articleSuggestions.filter((s) => s.status === "failed").length;

        // Sort: newest first (by createdAt)
        const sorted = [...job.articleSuggestions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const filtered = getFiltered(sorted);

        return (
          <div key={job._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Job header */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50">
                  <Sparkles size={20} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{job.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                    {scheduledCount > 0 && <span className="text-violet-600 font-medium">{scheduledCount} schemalagda</span>}
                    <span className="text-emerald-600">{completedCount} publicerade</span>
                    {failedCount > 0 && <span className="text-red-500">{failedCount} misslyckade</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => openSettings(job)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all" title="Installningar"><Settings2 size={15} /></button>
                <button onClick={() => setShowHistory(showHistory === job._id ? null : job._id)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all" title="Historik"><History size={15} /></button>
                <button onClick={() => deleteJob(job._id)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all" title="Ta bort"><Trash2 size={15} /></button>
              </div>
            </div>

            {/* Settings panel */}
            {editingSettings === job._id && (
              <div className="p-5 sm:p-6 bg-gray-50/80 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2"><Settings2 size={14} /> Installningar</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Forfattare</label>
                    <input type="text" value={settingsForm.author} onChange={(e) => setSettingsForm((p) => ({ ...p, author: e.target.value }))} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Standard-status</label>
                    <select value={settingsForm.defaultStatus} onChange={(e) => setSettingsForm((p) => ({ ...p, defaultStatus: e.target.value as "draft" | "published" }))} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                      <option value="draft">Utkast</option>
                      <option value="published">Publicerad</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">OpenAI-modell</label>
                    <select value={settingsForm.openaiModel} onChange={(e) => setSettingsForm((p) => ({ ...p, openaiModel: e.target.value }))} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                      <option value="gpt-4o">GPT-4o</option>
                      <option value="gpt-4o-mini">GPT-4o Mini</option>
                      <option value="gpt-4-turbo">GPT-4 Turbo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Sprak</label>
                    <select value={settingsForm.language} onChange={(e) => setSettingsForm((p) => ({ ...p, language: e.target.value }))} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                      <option value="sv">Svenska</option>
                      <option value="en">Engelska</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => saveSettings(job)} className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-all">Spara</button>
                  <button onClick={() => setEditingSettings(null)} className="px-4 py-2 bg-white text-gray-600 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 transition-all">Avbryt</button>
                </div>
              </div>
            )}

            {/* Run history */}
            {showHistory === job._id && (
              <div className="p-5 sm:p-6 bg-gray-50/80 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><History size={14} /> Korningshistorik</h4>
                {job.runHistory.length === 0 ? <p className="text-sm text-gray-500">Inga korningar annu.</p> : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {[...job.runHistory].reverse().slice(0, 30).map((run, i) => (
                      <div key={i} className={`flex items-center gap-3 p-3 rounded-lg text-sm ${run.status === "success" ? "bg-emerald-50" : "bg-red-50"}`}>
                        {run.status === "success" ? <CheckCircle2 size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-red-600 shrink-0" />}
                        <span className="text-gray-700 flex-1 truncate">{run.message}</span>
                        <span className="text-gray-400 text-[11px] shrink-0">{new Date(run.runAt).toLocaleString("sv-SE")}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Add suggestion form */}
            <div className="p-5 sm:p-6 border-b border-gray-100 bg-gradient-to-b from-emerald-50/30 to-transparent">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Plus size={14} className="text-emerald-600" /> Nytt artikelforslag
              </h4>
              <div className="flex flex-col gap-2 mb-2">
                <div className="flex-1 relative">
                  <FileText size={14} className="absolute left-3 top-3 text-gray-400" />
                  <textarea ref={promptInputRef} value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)}
                    placeholder="Beskriv vad artikeln ska handla om. Ju mer detaljer du ger, desto battre blir resultatet..."
                    rows={3}
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 resize-y min-h-[80px]" />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <div className="flex-1 relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Sokord (valfritt - annars valjer AI)"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400" />
                </div>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent min-w-[160px]">
                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Publiceringsdatum</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="date" value={newScheduledFor} onChange={(e) => setNewScheduledFor(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all" />
                  </div>
                </div>
                <button onClick={() => addSuggestion(job._id, false)} disabled={addingSuggestion === job._id || !newPrompt.trim() || !newScheduledFor}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-all disabled:opacity-50 shrink-0">
                  {addingSuggestion === job._id ? <Loader2 size={14} className="animate-spin" /> : <Calendar size={14} />}
                  Schemalägg
                </button>
                <div className="text-gray-300 hidden sm:flex items-center text-sm">eller</div>
                <button onClick={() => addSuggestion(job._id, true)} disabled={addingSuggestion === job._id || !newPrompt.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-all disabled:opacity-50 shrink-0">
                  {addingSuggestion === job._id ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  Publicera direkt
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">
                Schemalagda artiklar skapas automatiskt pa valt datum. &quot;Publicera direkt&quot; startar genereringen omedelbart.
              </p>
            </div>

            {/* Filter + list */}
            <div className="p-5 sm:p-6">
              {job.articleSuggestions.length > 0 && (
                <div className="flex items-center gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit flex-wrap">
                  {([
                    { key: "all", label: "Alla", count: job.articleSuggestions.length },
                    { key: "scheduled", label: "Schemalagda", count: scheduledCount },
                    { key: "completed", label: "Publicerade", count: completedCount },
                    { key: "failed", label: "Misslyckade", count: failedCount },
                  ] as const).map((tab) => (
                    <button key={tab.key} onClick={() => setFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === tab.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>
              )}

              {job.articleSuggestions.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">
                  <FileText size={32} className="mx-auto mb-3 opacity-30" />
                  Inga artikelforslag annu. Borja lagga till ovan!
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-sm">Inga forslag med denna filtrering.</div>
              ) : (
                <div className="space-y-1.5">
                  {filtered.map((suggestion) => {
                    const isRunning = runningIds.has(`${job._id}-${suggestion._id}`);
                    const isExpanded = expandedIds.has(suggestion._id);

                    return (
                      <div key={suggestion._id} className="group rounded-xl bg-gray-50/80 hover:bg-gray-100/80 transition-all border border-transparent hover:border-gray-200 overflow-hidden">
                        {/* Compact row — always visible */}
                        <div className="flex items-center gap-3 p-3.5 cursor-pointer" onClick={() => toggleExpanded(suggestion._id)}>
                          <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 leading-snug truncate">{suggestion.prompt}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {suggestion.scheduledFor && suggestion.status === "scheduled" && (
                              <span className="text-[11px] text-violet-600 font-medium hidden sm:inline">{formatShortDate(suggestion.scheduledFor)}</span>
                            )}
                            {suggestion.completedAt && suggestion.status === "completed" && (
                              <span className="text-[11px] text-emerald-600 font-medium hidden sm:inline">{formatShortDate(suggestion.completedAt)}</span>
                            )}
                            {statusBadge(suggestion.status)}
                            {(suggestion.status === "pending" || suggestion.status === "scheduled" || suggestion.status === "failed") && (
                              <button onClick={(e) => { e.stopPropagation(); runSuggestion(job._id, suggestion._id); }} disabled={isRunning}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-all disabled:opacity-50">
                                {isRunning ? <Loader2 size={11} className="animate-spin" /> : suggestion.status === "failed" ? <RotateCcw size={11} /> : <Send size={11} />}
                                {suggestion.status === "failed" ? "Igen" : "Kor"}
                              </button>
                            )}
                            {suggestion.status === "completed" && suggestion.generatedArticleId && (
                              <a href="/admin/articles" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-300 transition-all">
                                <FileText size={11} /> Visa
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Expanded details */}
                        {isExpanded && (
                          <div className="px-3.5 pb-3.5 pt-0 border-t border-gray-200/60 mt-0">
                            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                              <div>
                                <span className="text-gray-400">Prompt:</span>
                                <p className="text-gray-700 mt-0.5">{suggestion.prompt}</p>
                              </div>
                              <div>
                                <span className="text-gray-400">Kategori:</span>
                                <p className="text-gray-700 mt-0.5">{suggestion.category}</p>
                              </div>
                              <div>
                                <span className="text-gray-400">Sokord:</span>
                                <p className="text-gray-700 mt-0.5">
                                  {suggestion.usedKeyword || suggestion.keyword || <span className="italic text-gray-400">AI valjer</span>}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-400">Skapad:</span>
                                <p className="text-gray-700 mt-0.5">{formatDate(suggestion.createdAt)}</p>
                              </div>
                              {suggestion.scheduledFor && (
                                <div>
                                  <span className="text-gray-400">Schemalagd for:</span>
                                  <p className="text-gray-700 mt-0.5">{formatDate(suggestion.scheduledFor)}</p>
                                </div>
                              )}
                              {suggestion.completedAt && (
                                <div>
                                  <span className="text-gray-400">Publicerad:</span>
                                  <p className="text-gray-700 mt-0.5">{formatDate(suggestion.completedAt)}</p>
                                </div>
                              )}
                              {suggestion.error && (
                                <div className="sm:col-span-2">
                                  <span className="text-gray-400">Fel:</span>
                                  <p className="text-red-600 mt-0.5">{suggestion.error}</p>
                                </div>
                              )}
                            </div>
                            <div className="flex justify-end mt-3">
                              <button onClick={() => removeSuggestion(job._id, suggestion._id)} className="inline-flex items-center gap-1 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs transition-all">
                                <Trash2 size={12} /> Ta bort
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
