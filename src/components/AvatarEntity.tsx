"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Visitor } from "@/types/visitor";
import { DIVISION_MAP, getZoneCoords, VIP_THRESHOLD } from "@/data/divisions";
import { getDeterministicOffset } from "@/lib/validators";
import { AvatarArt } from "./AvatarArt";

interface AvatarEntityProps {
  visitor: Visitor;
}

function getActionBubble(action: string | null): {
  text: string;
  animClass: string;
} | null {
  if (!action) return null;
  if (action === "wave") return { text: "👋 Melambai!", animClass: "animate-avatar-wave" };
  if (action === "jump") return { text: "🚀 Lompat!", animClass: "animate-avatar-hop" };
  if (action === "hello") return { text: "💬 Halo RPL!", animClass: "animate-avatar-hop" };
  if (action === "spawn") return { text: "✨ Baru masuk!", animClass: "animate-avatar-pop" };
  if (action.startsWith("visit:")) {
    const divId = action.replace("visit:", "") as keyof typeof DIVISION_MAP;
    const div = DIVISION_MAP[divId];
    return {
      text: div ? `📍 Cek ${div.shortName}` : "📍 Pindah zona",
      animClass: "animate-avatar-hop",
    };
  }
  return null;
}

export function AvatarEntity({ visitor }: AvatarEntityProps) {
  const [showBubble, setShowBubble] = useState(false);

  const coords = useMemo(() => {
    const center = getZoneCoords(visitor.current_zone);
    const { dx, dy } = getDeterministicOffset(visitor.id, 6, 4.5);
    // Clamp within safe viewport bounds so labels/avatars never clip
    const x = Math.min(92, Math.max(8, center.x + dx));
    const y = Math.min(89, Math.max(14, center.y + dy));
    return { x, y };
  }, [visitor.current_zone, visitor.id]);

  const bubble = useMemo(
    () => getActionBubble(visitor.last_action),
    [visitor.last_action]
  );

  const isVip = visitor.visited_zones.length >= VIP_THRESHOLD;

  useEffect(() => {
    const updatedMs = new Date(visitor.action_updated_at).getTime();
    const ageMs = Date.now() - updatedMs;

    // Show bubble if the action happened recently (< 6s ago)
    if (bubble && ageMs < 6000) {
      setShowBubble(true);
      const remaining = Math.max(1200, 3500 - Math.max(0, ageMs));
      const timer = setTimeout(() => setShowBubble(false), remaining);
      return () => clearTimeout(timer);
    }

    setShowBubble(false);
    return undefined;
  }, [visitor.action_updated_at, visitor.last_action, bubble]);

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-in-out will-change-transform select-none pointer-events-none"
      style={{
        left: `${coords.x}%`,
        top: `${coords.y}%`,
        zIndex: showBubble ? 35 : Math.round(coords.y),
      }}
    >
      <div className="relative flex flex-col items-center">
        {/* Temporary status / reaction speech bubble */}
        {showBubble && bubble && (
          <div className="absolute -top-11 whitespace-nowrap rounded-xl border-2 border-slate-900 bg-white px-2.5 py-1 text-xs font-extrabold text-slate-900 shadow-lg animate-avatar-pop">
            {bubble.text}
            <div className="absolute left-1/2 -bottom-1.5 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-slate-900 bg-white" />
          </div>
        )}

        {/* Name & School Label */}
        <div
          className={`mb-1 flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[11px] font-bold shadow-md ${
            isVip
              ? "border-amber-400 bg-amber-950/90 text-amber-200"
              : "border-slate-600/90 bg-slate-900/90 text-white"
          }`}
        >
          {isVip && <span aria-hidden="true">★</span>}
          <span className="max-w-[96px] truncate">{visitor.name}</span>
          <span className="text-slate-400">•</span>
          <span className="max-w-[92px] truncate font-medium text-slate-300">
            {visitor.school_name}
          </span>
        </div>

        {/* Avatar Character */}
        <div
          className={`relative ${
            showBubble && bubble ? bubble.animClass : "animate-float-idle"
          }`}
        >
          <AvatarArt
            avatarId={visitor.avatar_id}
            size={52}
            className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]"
          />
          {/* Subtle floor shadow */}
          <div className="mx-auto -mt-1.5 h-2 w-9 rounded-full bg-black/45 blur-[2px]" />
        </div>
      </div>
    </div>
  );
}
