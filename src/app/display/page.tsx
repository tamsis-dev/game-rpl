"use client";

import React, { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AlertTriangle, MessageSquare, Radio, Users } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { renderRpgWorld, WorldPlayer } from "@/game/renderWorld";
import { useMultiplayerWorld } from "@/game/useMultiplayerWorld";

export default function DisplayPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [totalRegistered, setTotalRegistered] = useState<number>(0);
  const [joinUrl, setJoinUrl] = useState<string>("/join");
  const [topTypers, setTopTypers] = useState<
    { id: string; visitor_name: string; school_name: string; wpm: number; score: number }[]
  >([]);

  // Join multiplayer world in spectator mode (no local avatar)
  const { remotePlayersRef, onlineCount, connectionStatus, chatMessages } =
    useMultiplayerWorld({ localVisitor: null });

  // Compute QR target URL
  useEffect(() => {
    const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (envUrl && !envUrl.includes("your-project")) {
      const cleanBase = envUrl.replace(/\/+$/, "");
      setJoinUrl(`${cleanBase}/join`);
    } else if (typeof window !== "undefined") {
      setJoinUrl(`${window.location.origin}/join`);
    }
  }, []);

  // Track total registered visitors in DB (exact count + live INSERT increment)
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase
      .from("visitors")
      .select("*", { count: "exact", head: true })
      .then(({ count }) => {
        if (typeof count === "number") setTotalRegistered(count);
      });

    const dbChannel = supabase
      .channel("rpl-display-counter")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "visitors" },
        () => setTotalRegistered((prev) => prev + 1)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(dbChannel);
    };
  }, []);

  // Periodically fetch Top 3 Fast Typing Doorprize leaders for TV Stand
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const loadTop = () => {
      supabase
        .from("typing_scores")
        .select("id, visitor_name, school_name, wpm, score")
        .order("score", { ascending: false })
        .order("wpm", { ascending: false })
        .limit(3)
        .then(({ data }) => {
          if (data) setTopTypers(data);
        });
    };
    loadTop();
    const id = setInterval(loadTop, 15000);
    return () => clearInterval(id);
  }, []);

  // 60 FPS Full-World Spectator Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const players: WorldPlayer[] = [];
      for (const rp of remotePlayersRef.current.values()) {
        rp.x += (rp.targetX - rp.x) * Math.min(1, dt * 12);
        rp.y += (rp.targetY - rp.y) * Math.min(1, dt * 12);
        if (Math.hypot(rp.targetX - rp.x, rp.targetY - rp.y) < 1.2) {
          rp.isMoving = false;
        }
        if ((rp.mapId ?? "overworld") === "overworld") {
          players.push(rp);
        }
      }

      const rect = container.getBoundingClientRect();
      renderRpgWorld({
        ctx,
        canvasWidth: rect.width,
        canvasHeight: rect.height,
        players,
        localVisitedZones: [],
        nearbyBuildingId: null,
        cameraMode: "fit",
        time: now,
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [remotePlayersRef]);

  return (
    <main className="bg-neon-grid flex h-screen w-screen flex-col overflow-hidden text-white select-none">
      {/* Top Neon Esports Header Bar */}
      <header className="z-40 flex h-[68px] shrink-0 items-center justify-between border-b-2 border-cyan-500/35 bg-[#050816]/95 px-6 shadow-[0_6px_30px_rgba(6,182,212,0.18)] backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
          <div className="neon-glow-cyan flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-cyan-300/80 bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 font-mono text-sm font-black text-white">
            RPL
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-white via-cyan-200 to-violet-200 bg-clip-text text-lg lg:text-2xl font-black tracking-tight text-transparent">
              RPL TECH WORLD — LIVE NEON RPG SERVER
            </h1>
            <p className="font-mono text-xs font-bold text-cyan-300/90">
              5 MARKAS DIVISI • 2 PORTAL DUNIA IT • 🎁 LOMBA FAST TYPING DOORPRIZE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Live Online Counter */}
          <div
            className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-1.5 font-mono text-xs font-black shadow-lg ${
              connectionStatus === "live"
                ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-300 shadow-emerald-500/20"
                : "border-amber-400/60 bg-amber-500/15 text-amber-300"
            }`}
          >
            <Radio
              className={`h-4 w-4 ${
                connectionStatus === "live" ? "animate-pulse" : ""
              }`}
            />
            <span>{onlineCount} PEMAIN ONLINE</span>
          </div>

          {/* Total Registered Counter */}
          <div className="neon-glow-cyan flex items-center gap-2 rounded-2xl border-2 border-cyan-400/70 bg-gradient-to-r from-blue-950/90 to-violet-950/90 px-4 py-1.5 font-mono text-sm font-black text-white">
            <Users className="h-4 w-4 text-cyan-300" />
            <span>TOTAL: {totalRegistered} SISWA</span>
          </div>
        </div>
      </header>

      {/* Full-Map Spectator Canvas */}
      <div ref={containerRef} className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

        {!isSupabaseConfigured && (
          <div className="absolute left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-amber-400 bg-amber-950/95 px-4 py-2 text-xs font-bold text-amber-200 shadow-xl">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>
              Mode Preview — Isi NEXT_PUBLIC_SUPABASE_URL &amp; ANON_KEY di
              .env.local untuk mengaktifkan Realtime.
            </span>
          </div>
        )}

        {/* Bottom-Left: Top 3 Doorprize Fast Typing + Live Chat Feed */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-30 flex flex-col gap-2.5 w-80 lg:w-96">
          {topTypers.length > 0 && (
            <div className="neon-panel neon-glow-amber rounded-2xl border-2 border-amber-400/80 p-3.5 backdrop-blur-xl">
              <div className="mb-2 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-amber-300">
                <span>🎁 Top 3 Doorprize Ketik Cepat</span>
                <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                  LIVE
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                {topTypers.map((t, i) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-2.5 py-1"
                  >
                    <span className="truncate font-extrabold text-white">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"} {t.visitor_name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-black text-amber-300">
                      {t.wpm} WPM • {t.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="neon-panel rounded-2xl border-2 border-cyan-400/35 p-3.5 backdrop-blur-xl">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-cyan-300">
              <MessageSquare className="h-3.5 w-3.5" />
              Live Server Chat
            </div>
            <div className="space-y-1 text-xs">
              {chatMessages.length === 0 ? (
                <p className="text-slate-300">
                  Scan QR Code di kanan bawah untuk masuk ke dunia RPG &amp;
                  rebutkan Doorprize!
                </p>
              ) : (
                chatMessages.slice(-4).map((m) => (
                  <div key={m.id} className="truncate">
                    <span className="font-extrabold text-cyan-300">
                      {m.senderName}:{" "}
                    </span>
                    <span className="text-slate-100">{m.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Permanent Bottom-Right Neon-Framed QR Code Card */}
        <aside className="neon-glow-cyan absolute bottom-5 right-5 z-40 flex flex-col items-center rounded-3xl border-2 border-cyan-300 bg-gradient-to-b from-white to-cyan-50 p-4 text-slate-900 shadow-2xl">
          <span className="mb-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-white shadow">
            ★ GRATIS MAIN ★
          </span>
          <div className="rounded-2xl border-2 border-slate-900/15 bg-white p-2 shadow-inner">
            <QRCodeSVG
              value={joinUrl}
              size={130}
              level="M"
              includeMargin={false}
            />
          </div>
          <p className="mt-2.5 text-center text-xs font-black uppercase tracking-wide text-slate-950">
            SCAN &amp; MAIN BARENG!
          </p>
          <p className="text-center text-[10px] font-bold text-blue-700">
            RPL Tech World • Doorprize Menanti
          </p>
        </aside>
      </div>
    </main>
  );
}
