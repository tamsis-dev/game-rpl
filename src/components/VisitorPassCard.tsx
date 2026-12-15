"use client";

import React from "react";
import { Award, CheckCircle2, Sparkles } from "lucide-react";
import { Visitor } from "@/types/visitor";
import { DIVISIONS, VIP_THRESHOLD } from "@/data/divisions";
import { formatVisitorNumber } from "@/lib/validators";
import { AvatarArt } from "./AvatarArt";

interface VisitorPassCardProps {
  visitor: Visitor;
}

export function VisitorPassCard({ visitor }: VisitorPassCardProps) {
  const visitedCount = visitor.visited_zones.length;
  const totalDivisions = DIVISIONS.length;
  const isVip = visitedCount >= VIP_THRESHOLD;
  const progressPercent = Math.min(
    100,
    Math.round((visitedCount / totalDivisions) * 100)
  );

  return (
    <section
      className={`relative overflow-hidden rounded-3xl border-2 p-5 transition-all duration-300 ${
        isVip
          ? "neon-glow-amber border-amber-400 bg-gradient-to-br from-amber-950 via-[#1b1407] to-[#0b0f1e] text-white"
          : "neon-panel neon-glow-cyan border-cyan-400/70 text-white"
      }`}
    >
      {/* Subtle Holographic Corner Accent */}
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl ${
          isVip ? "bg-amber-400/25" : "bg-cyan-400/20"
        }`}
      />

      {/* Top Badge Strip */}
      <div className="relative mb-3.5 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider shadow ${
            isVip
              ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950"
              : "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950"
          }`}
        >
          {isVip ? (
            <>
              <Award className="h-3.5 w-3.5" />★ VIP EXPLORER
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              PLAYER ID CARD
            </>
          )}
        </span>

        <span
          className={`rounded-xl border px-2.5 py-0.5 font-mono text-sm font-black ${
            isVip
              ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
              : "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
          }`}
        >
          {formatVisitorNumber(visitor.visitor_number)}
        </span>
      </div>

      {/* Identity Row */}
      <div className="relative flex items-center gap-3.5">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 shadow-lg ${
            isVip
              ? "border-amber-300 bg-gradient-to-br from-amber-100 to-yellow-200"
              : "border-cyan-400 bg-gradient-to-br from-slate-800 to-slate-900"
          }`}
        >
          <AvatarArt avatarId={visitor.avatar_id} size={52} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-black leading-tight text-white">
            {visitor.name}
          </h2>
          <p className="truncate text-sm font-bold text-cyan-200/90">
            {visitor.school_name}
          </p>
          <p className="mt-0.5 font-mono text-xs text-slate-400">
            WA: {visitor.whatsapp}
          </p>
        </div>
      </div>

      {/* Progress Section */}
      <div className="relative mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-300">Explorer Stamp</span>
          <span className="font-mono text-cyan-300">
            {visitedCount}/{totalDivisions} Divisi
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full border border-white/10 bg-slate-900/90">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isVip
                ? "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500"
                : "bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Stamp Dots */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5">
          {DIVISIONS.map((div) => {
            const visited = visitor.visited_zones.includes(div.id);
            return (
              <div
                key={div.id}
                className={`flex flex-1 items-center justify-center gap-1 rounded-lg border py-1.5 text-[10px] font-extrabold transition-all ${
                  visited
                    ? "border-white/30 text-white shadow-md"
                    : "border-slate-700/80 bg-slate-900/80 text-slate-500"
                }`}
                style={
                  visited
                    ? {
                        backgroundColor: div.accentHex,
                        boxShadow: `0 0 12px ${div.accentHex}66`,
                      }
                    : undefined
                }
                title={div.name}
              >
                {visited && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                <span className="truncate px-0.5">
                  {div.shortName.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* VIP Reward Callout or Hint */}
      {isVip ? (
        <div className="relative mt-4 rounded-2xl border-2 border-amber-400 bg-amber-400/15 px-3 py-2.5 text-center shadow-inner">
          <p className="text-xs font-black uppercase tracking-wide text-amber-300">
            🎉 VIP EXPLORER — TUNJUKKAN KE PANITIA UNTUK KLAIM STIKER!
          </p>
        </div>
      ) : (
        <p className="relative mt-3.5 text-center text-xs font-medium text-slate-300">
          Kunjungi{" "}
          <strong className="text-amber-300">
            {VIP_THRESHOLD - visitedCount} divisi lagi
          </strong>{" "}
          untuk membuka kartu emas{" "}
          <strong className="text-amber-300">VIP Explorer</strong> &amp; klaim
          stiker!
        </p>
      )}
    </section>
  );
}
