"use client";

import React from "react";
import {
  Code2,
  Gamepad2,
  Palette,
  Database,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DivisionId, DivisionInfo } from "@/types/visitor";

interface DivisionZoneCardProps {
  division: DivisionInfo;
  activeCount: number;
}

export function DivisionIcon({
  divisionId,
  className = "h-5 w-5",
  style,
}: {
  divisionId: DivisionId;
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (divisionId) {
    case "web-app":
      return <Code2 className={className} style={style} />;
    case "game-dev":
      return <Gamepad2 className={className} style={style} />;
    case "ui-ux":
      return <Palette className={className} style={style} />;
    case "cloud-db":
      return <Database className={className} style={style} />;
    case "qa-sec":
      return <ShieldCheck className={className} style={style} />;
  }
}

export function DivisionZoneCard({
  division,
  activeCount,
}: DivisionZoneCardProps) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 w-[26%] min-w-[230px] max-w-[360px] h-[25%] min-h-[145px] rounded-2xl border-2 p-3.5 flex flex-col justify-between transition-colors"
      style={{
        left: `${division.x}%`,
        top: `${division.y}%`,
        backgroundColor: division.bgRgba,
        borderColor: division.accentHex,
        boxShadow: `0 0 0 1px rgba(15,23,42,0.4), inset 0 0 24px ${division.bgRgba}`,
      }}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900/40 text-white shadow-sm"
            style={{ backgroundColor: division.accentHex }}
          >
            <DivisionIcon divisionId={division.id} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm lg:text-base font-extrabold tracking-tight text-white uppercase">
              {division.name}
            </h2>
            <p
              className="truncate text-[11px] lg:text-xs font-semibold"
              style={{ color: division.badgeTextHex }}
            >
              {division.analogy}
            </p>
          </div>
        </div>

        {/* Live zone occupant pill */}
        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-slate-950/70 px-2 py-0.5 font-mono text-xs font-bold text-white">
          <Users className="h-3.5 w-3.5" style={{ color: division.accentHex }} />
          <span>{activeCount}</span>
        </div>
      </div>

      {/* Bottom subtle corner tag */}
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-300/75">
        <span>MARKAS DIVISI</span>
        <span style={{ color: division.badgeTextHex }}>#{division.id}</span>
      </div>
    </div>
  );
}
