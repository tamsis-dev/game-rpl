"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Download,
  Keyboard,
  Loader2,
  Lock,
  Radio,
  RefreshCw,
  School,
  Users,
} from "lucide-react";
import { Visitor } from "@/types/visitor";
import { DIVISIONS, getZoneLabel, VIP_THRESHOLD } from "@/data/divisions";
import { formatVisitorNumber } from "@/lib/validators";
import {
  isSupabaseConfigured,
  normalizeVisitorRow,
  supabase,
} from "@/lib/supabase";

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "2027";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminPage() {
  const [pinInput, setPinInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [typingScores, setTypingScores] = useState<
    {
      id: string;
      visitor_id: string;
      visitor_name: string;
      school_name: string;
      wpm: number;
      accuracy: number;
      words_completed: number;
      score: number;
      created_at: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [latestScoreId, setLatestScoreId] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState<string | null>(null);

  const fetchAllVisitors = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setFetchError(null);
    try {
      const { data, error } = await supabase
        .from("visitors")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVisitors((data ?? []).map(normalizeVisitorRow));

      const { data: typingData } = await supabase
        .from("typing_scores")
        .select(
          "id, visitor_id, visitor_name, school_name, wpm, accuracy, words_completed, score, created_at"
        )
        .order("score", { ascending: false })
        .order("wpm", { ascending: false })
        .limit(20);
      if (typingData) {
        setTypingScores(typingData);
      }
    } catch (err: unknown) {
      setFetchError(
        err instanceof Error
          ? err.message
          : typeof err === "object" &&
              err !== null &&
              "message" in err &&
              typeof (err as { message?: unknown }).message === "string"
            ? (err as { message: string }).message
            : "Gagal memuat data pengunjung."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    fetchAllVisitors();

    if (!isSupabaseConfigured) return;

    // Live Supabase Realtime subscription for visitors & typing_scores
    const adminChannel = supabase
      .channel("rpl-admin-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visitors" },
        (payload) => {
          const next = normalizeVisitorRow(
            payload.new as Record<string, unknown>
          );
          setVisitors((prev) => {
            if (prev.some((v) => v.id === next.id)) return prev;
            return [next, ...prev];
          });
          setLiveToast(`👤 Pendaftar baru: ${next.name} (${next.school_name})`);
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "visitors" },
        (payload) => {
          const updated = normalizeVisitorRow(
            payload.new as Record<string, unknown>
          );
          setVisitors((prev) =>
            prev.map((v) => (v.id === updated.id ? updated : v))
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "typing_scores" },
        (payload) => {
          const row = payload.new as {
            id: string;
            visitor_id: string;
            visitor_name: string;
            school_name: string;
            wpm: number;
            accuracy: number;
            words_completed: number;
            score: number;
            created_at: string;
          };
          if (!row?.id) return;
          setLatestScoreId(row.id);
          setLiveToast(
            `⌨️ Skor Fast Typing baru: ${row.visitor_name} — ${row.wpm} WPM (${row.score} Poin)!`
          );
          setTypingScores((prev) => {
            if (prev.some((r) => r.id === row.id)) return prev;
            return [...prev, row]
              .sort((a, b) => b.score - a.score || b.wpm - a.wpm)
              .slice(0, 20);
          });
        }
      )
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    // Silent fallback sync every 15s (keeps leaderboard fresh even before Realtime SQL is run)
    const pollId = setInterval(() => {
      supabase
        .from("typing_scores")
        .select(
          "id, visitor_id, visitor_name, school_name, wpm, accuracy, words_completed, score, created_at"
        )
        .order("score", { ascending: false })
        .order("wpm", { ascending: false })
        .limit(20)
        .then(({ data }) => {
          if (data) setTypingScores(data);
        });
    }, 15000);

    return () => {
      clearInterval(pollId);
      supabase.removeChannel(adminChannel);
      setRealtimeLive(false);
    };
  }, [authenticated, fetchAllVisitors]);

  useEffect(() => {
    if (!liveToast) return;
    const t = setTimeout(() => setLiveToast(null), 5000);
    return () => clearTimeout(t);
  }, [liveToast]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setAuthenticated(true);
      setPinError(null);
    } else {
      setPinError("PIN panitia tidak sesuai.");
    }
  };

  // Aggregations
  const stats = useMemo(() => {
    const total = visitors.length;
    const vipCount = visitors.filter(
      (v) => v.visited_zones.length >= VIP_THRESHOLD
    ).length;

    const schoolCounts = new Map<string, number>();
    const divisionCounts = new Map<string, number>();
    for (const div of DIVISIONS) {
      divisionCounts.set(div.id, 0);
    }

    for (const v of visitors) {
      const schoolKey = v.school_name.trim().toUpperCase();
      if (schoolKey) {
        schoolCounts.set(schoolKey, (schoolCounts.get(schoolKey) ?? 0) + 1);
      }
      const uniqueVisited = new Set(v.visited_zones);
      if (v.current_zone !== "lobby") {
        uniqueVisited.add(v.current_zone);
      }
      for (const divId of uniqueVisited) {
        divisionCounts.set(divId, (divisionCounts.get(divId) ?? 0) + 1);
      }
    }

    const topSchools = Array.from(schoolCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topDivisions = DIVISIONS.map((div) => ({
      division: div,
      count: divisionCounts.get(div.id) ?? 0,
    })).sort((a, b) => b.count - a.count);

    return {
      total,
      vipCount,
      uniqueSchools: schoolCounts.size,
      topSchools,
      topDivisions,
    };
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return visitors;
    return visitors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.school_name.toLowerCase().includes(q) ||
        v.whatsapp.includes(q)
    );
  }, [visitors, searchQuery]);

  const handleExportCsv = () => {
    const headers = [
      "visitor_number",
      "name",
      "school_name",
      "whatsapp",
      "current_zone",
      "visited_zones",
      "created_at",
    ];

    const rows = visitors.map((v) =>
      [
        v.visitor_number,
        v.name,
        v.school_name,
        v.whatsapp,
        v.current_zone,
        v.visited_zones.join("|"),
        v.created_at,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `rpl-visitors-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <main className="bg-neon-grid flex min-h-screen items-center justify-center p-4 text-white">
        <section className="neon-panel neon-glow-cyan w-full max-w-sm rounded-3xl border-2 border-cyan-400/50 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg">
            <Lock className="h-6 w-6" />
          </div>
          <span className="inline-block rounded-full bg-cyan-500/20 px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-cyan-300">
            RPL COMMAND CENTER
          </span>
          <h1 className="mt-1.5 text-xl font-black text-white">
            Dashboard Rekap Panitia
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            Masukkan PIN panitia untuk memantau pengunjung, acuan Doorprize
            Fast Typing secara realtime, dan export CSV.
          </p>

          <form onSubmit={handlePinSubmit} className="mt-5 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN"
              className="h-12 w-full rounded-xl border-2 border-slate-700 bg-[#050816] px-4 text-center font-mono text-lg font-bold tracking-widest text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_16px_rgba(34,211,238,0.3)]"
              autoFocus
            />
            {pinError && (
              <p className="text-center text-xs font-bold text-rose-400">
                {pinError}
              </p>
            )}
            <button
              type="submit"
              className="h-12 w-full rounded-xl border-2 border-cyan-300/70 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-sm font-black text-white shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:brightness-110 active:scale-[0.98]"
            >
              Buka Command Center
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="bg-neon-grid min-h-screen pb-14 text-white">
      {/* Neon Command Center Header */}
      <header className="sticky top-0 z-30 border-b-2 border-cyan-500/30 bg-[#050816]/90 px-4 py-3.5 backdrop-blur-xl shadow-[0_6px_30px_rgba(6,182,212,0.14)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="neon-glow-cyan flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 font-mono text-xs font-black text-white">
              RPL
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-white via-cyan-200 to-violet-200 bg-clip-text text-lg font-black tracking-tight text-transparent">
                RPL Command Center — Rekap Panitia
              </h1>
              <p className="font-mono text-[11px] font-bold text-cyan-300/80">
                LIVE DATABASE PENGUNJUNG SMP &amp; ACUAN DOORPRIZE
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border-2 px-3 font-mono text-xs font-black ${
                realtimeLive
                  ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-300 shadow-sm shadow-emerald-500/20"
                  : "border-amber-400/60 bg-amber-500/15 text-amber-300"
              }`}
            >
              <Radio
                className={`h-3.5 w-3.5 ${realtimeLive ? "animate-pulse" : ""}`}
              />
              <span>{realtimeLive ? "LIVE REALTIME" : "SYNC 15s"}</span>
            </div>
            <button
              type="button"
              onClick={fetchAllVisitors}
              disabled={loading}
              className="neon-panel inline-flex h-10 items-center gap-1.5 rounded-xl border border-cyan-400/40 px-3.5 text-xs font-extrabold text-cyan-100 hover:border-cyan-300 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={visitors.length === 0}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-emerald-300/80 bg-gradient-to-r from-emerald-500 to-teal-500 px-4 text-xs font-black text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.35)] hover:brightness-110 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              CSV Pengunjung ({visitors.length})
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
        {!isSupabaseConfigured && (
          <div className="flex items-start gap-2.5 rounded-2xl border-2 border-amber-400/70 bg-amber-950/75 p-4 text-xs font-semibold text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Supabase belum dikonfigurasi. Lengkapi .env.local untuk memuat
              data pengunjung.
            </span>
          </div>
        )}

        {liveToast && (
          <div className="neon-glow-cyan flex items-center justify-between gap-2 rounded-2xl border-2 border-emerald-400 bg-emerald-950/85 px-4 py-3 text-xs sm:text-sm font-extrabold text-emerald-200">
            <span>🔔 {liveToast}</span>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-xs font-bold text-emerald-300 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {fetchError && (
          <div className="rounded-2xl border-2 border-rose-500 bg-rose-950/80 p-4 text-sm font-bold text-rose-200">
            {fetchError}
          </div>
        )}

        {/* 4 Neon Metric Cards */}
        <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className="neon-panel rounded-2xl border-2 border-cyan-400/40 p-4">
            <div className="flex items-center justify-between text-cyan-300">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                Total Pendaftar
              </span>
              <Users className="h-5 w-5 text-cyan-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-black text-white">
              {stats.total}
            </p>
          </div>

          <div className="neon-glow-amber rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-amber-950/80 to-[#0d1226] p-4">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                VIP Explorer
              </span>
              <Award className="h-5 w-5 text-amber-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-black text-amber-200">
              {stats.vipCount}
            </p>
          </div>

          <div className="neon-panel rounded-2xl border-2 border-emerald-400/40 p-4">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                Asal SMP
              </span>
              <School className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-black text-white">
              {stats.uniqueSchools}
            </p>
          </div>

          <div className="neon-panel rounded-2xl border-2 border-violet-400/50 p-4">
            <div className="flex items-center justify-between text-violet-300">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                Rekor Typing
              </span>
              <Keyboard className="h-5 w-5 text-violet-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-black text-white">
              {typingScores.length}
            </p>
          </div>
        </section>

        {/* PROMINENT DOORPRIZE LEADERBOARD (TOP PRIORITY FOR PANITIA) */}
        <section className="neon-panel neon-glow-amber overflow-hidden rounded-3xl border-2 border-amber-400/75">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/30 bg-gradient-to-r from-amber-500/20 via-amber-950/40 to-transparent p-4">
            <div>
              <h2 className="text-base sm:text-lg font-black text-amber-200">
                🎁 Peringkat Acuan Doorprize — Fast Typing RPL
              </h2>
              <p className="text-xs text-slate-300">
                Update otomatis secara realtime berdasarkan Skor &amp; WPM
                tertinggi dari database Supabase.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl border border-amber-400/50 bg-amber-400/15 px-2.5 py-1 font-mono text-xs font-black text-amber-300">
                {typingScores.length} Rekor
              </span>
              {typingScores.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const waMap = new Map(
                      visitors.map((v) => [v.id, v.whatsapp])
                    );
                    const headers = [
                      "rank",
                      "nama",
                      "asal_smp",
                      "whatsapp",
                      "wpm",
                      "akurasi",
                      "frasa",
                      "skor",
                      "waktu",
                    ];
                    const rows = typingScores.map((r, idx) =>
                      [
                        idx + 1,
                        r.visitor_name,
                        r.school_name,
                        waMap.get(r.visitor_id) ?? "-",
                        r.wpm,
                        `${r.accuracy}%`,
                        r.words_completed,
                        r.score,
                        r.created_at,
                      ]
                        .map(escapeCsvCell)
                        .join(",")
                    );
                    const blob = new Blob(
                      [[headers.join(","), ...rows].join("\n")],
                      { type: "text/csv;charset=utf-8;" }
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `doorprize-fast-typing-rpl-${new Date()
                      .toISOString()
                      .slice(0, 10)}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1.5 text-xs font-black text-slate-950 shadow hover:brightness-105"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV Doorprize
                </button>
              )}
            </div>
          </div>
          {typingScores.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-400">
              Belum ada skor Fast Typing tersimpan (pastikan tabel{" "}
              <code className="font-mono text-amber-300">typing_scores</code>{" "}
              sudah dibuat di Supabase).
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/5 text-xs font-extrabold uppercase tracking-wider text-amber-200/90">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Asal SMP</th>
                    <th className="px-4 py-3">WhatsApp</th>
                    <th className="px-4 py-3">WPM</th>
                    <th className="px-4 py-3">Akurasi</th>
                    <th className="px-4 py-3">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {typingScores.map((row, idx) => {
                    const wa =
                      visitors.find((v) => v.id === row.visitor_id)?.whatsapp ??
                      "-";
                    return (
                      <tr
                        key={row.id}
                        className={
                          row.id === latestScoreId
                            ? "bg-emerald-500/20 transition-colors"
                            : idx < 3
                              ? "bg-amber-400/10 hover:bg-amber-400/15"
                              : "hover:bg-white/5"
                        }
                      >
                        <td className="px-4 py-3 font-mono text-xs font-black text-amber-300">
                          {idx === 0
                            ? "🥇 #1"
                            : idx === 1
                              ? "🥈 #2"
                              : idx === 2
                                ? "🥉 #3"
                                : `#${idx + 1}`}
                        </td>
                        <td className="px-4 py-3 font-extrabold text-white">
                          {row.visitor_name}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {row.school_name}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-cyan-300">
                          {wa}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-black text-cyan-300">
                          {row.wpm} WPM
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-emerald-300">
                          {row.accuracy}%
                        </td>
                        <td className="px-4 py-3 font-mono text-sm font-black text-amber-300">
                          {row.score}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Top 5 Schools & Top Divisions */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Top 5 Asal SMP */}
          <div className="neon-panel rounded-3xl border-2 border-cyan-400/35 p-5">
            <div className="mb-4 flex items-center gap-2">
              <School className="h-5 w-5 text-cyan-400" />
              <h2 className="text-base font-black text-white">
                Top 5 Asal SMP
              </h2>
            </div>

            {stats.topSchools.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada data pendaftar.</p>
            ) : (
              <div className="space-y-3">
                {stats.topSchools.map(([school, count]) => {
                  const pct =
                    stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={school}>
                      <div className="mb-1 flex items-center justify-between text-xs font-bold">
                        <span className="truncate text-slate-100">{school}</span>
                        <span className="font-mono text-cyan-300">
                          {count} siswa ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Divisi Diminati */}
          <div className="neon-panel rounded-3xl border-2 border-violet-400/35 p-5">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-violet-400" />
              <h2 className="text-base font-black text-white">
                Minat Divisi IT Terfavorit
              </h2>
            </div>

            <div className="space-y-3">
              {stats.topDivisions.map(({ division, count }) => {
                const maxCount = Math.max(
                  1,
                  ...stats.topDivisions.map((d) => d.count)
                );
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={division.id}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-100">{division.name}</span>
                      <span className="font-mono text-slate-300">
                        {count} kunjungan
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${count === 0 ? 0 : pct}%`,
                          backgroundColor: division.accentHex,
                          boxShadow: `0 0 10px ${division.accentHex}88`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Registrants Table */}
        <section className="neon-panel overflow-hidden rounded-3xl border-2 border-cyan-400/35">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4">
            <h2 className="text-base font-black text-white">
              Daftar Pendaftar Terbaru
            </h2>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, SMP, atau nomor WA..."
              className="h-10 w-full sm:w-72 rounded-xl border-2 border-slate-700 bg-[#050816] px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-xs font-extrabold uppercase tracking-wider text-cyan-200/90">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Asal SMP</th>
                  <th className="px-4 py-3">WhatsApp</th>
                  <th className="px-4 py-3">Zona Aktif</th>
                  <th className="px-4 py-3">Progres</th>
                  <th className="px-4 py-3">Waktu Daftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {loading && visitors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-cyan-400" />
                      Memuat data...
                    </td>
                  </tr>
                ) : filteredVisitors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Tidak ada data pendaftar yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredVisitors.map((v) => {
                    const isVip = v.visited_zones.length >= VIP_THRESHOLD;
                    return (
                      <tr key={v.id} className="hover:bg-white/5">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-cyan-300">
                          {formatVisitorNumber(v.visitor_number)}
                        </td>
                        <td className="px-4 py-3 font-extrabold text-white">
                          {v.name}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {v.school_name}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-300">
                          {v.whatsapp}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-300">
                          {getZoneLabel(v.current_zone)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                              isVip
                                ? "border border-amber-400 bg-amber-400/20 text-amber-300"
                                : "border border-slate-700 bg-slate-800/80 text-slate-300"
                            }`}
                          >
                            {v.visited_zones.length}/5 {isVip ? "★ VIP" : ""}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-400 whitespace-nowrap">
                          {new Date(v.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
