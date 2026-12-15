"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RealtimeChannel } from "@supabase/supabase-js";
import { Visitor } from "@/types/visitor";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { FacingDir, UfoStage, WorldPlayer } from "./renderWorld";
import { SPAWN_POINT } from "./worldData";
import { WorldMapId } from "./mapsData";

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  schoolName: string;
  text: string;
  isSystem?: boolean;
  timestamp: number;
}

export type PlayerInteractionType = "highfive" | "confetti" | "rps" | "greet";

export interface PlayerInteractionBroadcast {
  id: string;
  type: PlayerInteractionType;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  summaryText: string;
  timestamp: number;
}

export interface UfoStateBroadcast {
  playerId: string;
  playerName: string;
  stage: UfoStage;
  x: number;
  y: number;
}

interface PresencePayload {
  id: string;
  visitor_number: number;
  name: string;
  school_name: string;
  avatar_id: string;
  x: number;
  y: number;
  dir: FacingDir;
  visitedCount: number;
  mapId?: WorldMapId;
}

interface MoveBroadcast {
  id: string;
  x: number;
  y: number;
  dir: FacingDir;
  isMoving: boolean;
  visitedCount: number;
  mapId?: WorldMapId;
}

interface ChatBroadcast {
  id: string;
  senderId: string;
  senderName: string;
  schoolName: string;
  text: string;
  emote?: "wave" | "jump" | "hello";
  timestamp: number;
}

const CHANNEL_NAME = "rpl-rpg-world";

// Lightweight Indonesian profanity filter for SMP exhibition safety
const BLOCKED_WORDS = [
  "anjing",
  "anjir",
  "bangsat",
  "babi",
  "kontol",
  "memek",
  "jembut",
  "ngentot",
  "tolol",
  "goblok",
  "bajingan",
  "kampret",
  "asu",
  "jancok",
  "jancuk",
  "fuck",
  "shit",
  "bitch",
];

export function sanitizeChatText(raw: string): string {
  let clean = raw.trim().slice(0, 60);
  for (const word of BLOCKED_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    clean = clean.replace(regex, "***");
  }
  return clean;
}

interface UseMultiplayerOptions {
  /** Pass null for spectator mode (used on /display TV stand) */
  localVisitor: Visitor | null;
  initialPos?: { x: number; y: number };
  onInteraction?: (event: PlayerInteractionBroadcast) => void;
}

export function useMultiplayerWorld({
  localVisitor,
  initialPos = SPAWN_POINT,
  onInteraction,
}: UseMultiplayerOptions) {
  const remotePlayersRef = useRef<Map<string, WorldPlayer>>(new Map());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const lastBroadcastRef = useRef<number>(0);
  const onInteractionRef = useRef(onInteraction);
  onInteractionRef.current = onInteraction;

  const [onlineCount, setOnlineCount] = useState<number>(localVisitor ? 1 : 0);
  const [connectionStatus, setConnectionStatus] = useState<
    "connecting" | "live" | "error"
  >("connecting");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const pushChat = useCallback((msg: ChatMessage) => {
    setChatMessages((prev) => [...prev.slice(-24), msg]);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setConnectionStatus("error");
      return;
    }

    const presenceKey = localVisitor
      ? localVisitor.id
      : `spectator-${Math.random().toString(36).slice(2, 9)}`;

    const channel = supabase.channel(CHANNEL_NAME, {
      config: {
        presence: { key: presenceKey },
        broadcast: { self: false },
      },
    });

    channelRef.current = channel;

    const syncPresence = () => {
      const state = channel.presenceState<PresencePayload>();
      const activeIds = new Set<string>();
      let count = 0;

      for (const [key, entries] of Object.entries(state)) {
        if (key.startsWith("spectator-")) continue;
        const latest = entries[entries.length - 1];
        if (!latest || !latest.id) continue;
        count += 1;
        if (localVisitor && latest.id === localVisitor.id) continue;

        activeIds.add(latest.id);
        const existing = remotePlayersRef.current.get(latest.id);
        if (existing) {
          existing.visitedCount = latest.visitedCount ?? existing.visitedCount;
          existing.name = latest.name;
          existing.school_name = latest.school_name;
          existing.avatar_id = latest.avatar_id;
          existing.mapId = latest.mapId ?? existing.mapId ?? "overworld";
        } else {
          remotePlayersRef.current.set(latest.id, {
            id: latest.id,
            visitor_number: latest.visitor_number ?? 0,
            name: latest.name,
            school_name: latest.school_name,
            avatar_id: latest.avatar_id,
            x: latest.x ?? SPAWN_POINT.x,
            y: latest.y ?? SPAWN_POINT.y,
            targetX: latest.x ?? SPAWN_POINT.x,
            targetY: latest.y ?? SPAWN_POINT.y,
            dir: latest.dir ?? "down",
            isMoving: false,
            visitedCount: latest.visitedCount ?? 0,
            mapId: latest.mapId ?? "overworld",
            ufoStage: "none",
          });
        }
      }

      // Remove disconnected players
      for (const id of Array.from(remotePlayersRef.current.keys())) {
        if (!activeIds.has(id)) {
          remotePlayersRef.current.delete(id);
        }
      }

      setOnlineCount(count);
    };

    channel
      .on("presence", { event: "sync" }, syncPresence)
      .on("broadcast", { event: "move" }, ({ payload }) => {
        const data = payload as MoveBroadcast;
        if (!data?.id) return;
        if (localVisitor && data.id === localVisitor.id) return;

        const target = remotePlayersRef.current.get(data.id);
        if (target) {
          const nextMap = data.mapId ?? "overworld";
          if (target.mapId !== nextMap) {
            target.x = data.x;
            target.y = data.y;
          }
          target.mapId = nextMap;
          target.targetX = data.x;
          target.targetY = data.y;
          target.dir = data.dir;
          target.isMoving = data.isMoving;
          target.visitedCount = data.visitedCount;
        }
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        const data = payload as ChatBroadcast;
        if (!data?.senderId) return;

        const now = performance.now();
        const target = remotePlayersRef.current.get(data.senderId);
        if (target) {
          target.bubbleText = data.text;
          target.bubbleUntil = now + 4200;
          if (data.emote === "jump") {
            target.jumpUntil = now + 700;
          }
        }

        pushChat({
          id: data.id,
          senderId: data.senderId,
          senderName: data.senderName,
          schoolName: data.schoolName,
          text: data.text,
          timestamp: data.timestamp,
        });
      })
      .on("broadcast", { event: "interact" }, ({ payload }) => {
        const data = payload as PlayerInteractionBroadcast;
        if (!data?.fromId) return;

        const now = performance.now();
        const sender = remotePlayersRef.current.get(data.fromId);
        if (sender) {
          sender.bubbleText = data.summaryText;
          sender.bubbleUntil = now + 4200;
          if (data.type === "highfive" || data.type === "confetti") {
            sender.jumpUntil = now + 700;
          }
        }
        const receiver = remotePlayersRef.current.get(data.toId);
        if (receiver) {
          receiver.bubbleText = data.summaryText;
          receiver.bubbleUntil = now + 4200;
          if (data.type === "highfive" || data.type === "confetti") {
            receiver.jumpUntil = now + 700;
          }
        }

        pushChat({
          id: data.id,
          senderId: data.fromId,
          senderName: data.fromName,
          schoolName: "",
          text: data.summaryText,
          isSystem: true,
          timestamp: data.timestamp,
        });

        onInteractionRef.current?.(data);
      })
      .on("broadcast", { event: "ufo" }, ({ payload }) => {
        const data = payload as UfoStateBroadcast;
        if (!data?.playerId) return;
        if (localVisitor && data.playerId === localVisitor.id) return;

        const target = remotePlayersRef.current.get(data.playerId);
        if (target) {
          target.ufoStage = data.stage;
          target.ufoStartedAt = performance.now();
          target.targetX = data.x;
          target.targetY = data.y;
          if (data.stage === "beaming") {
            target.bubbleText = "👽 TOLONG! Lagi AFK diculik UFO!";
            target.bubbleUntil = performance.now() + 4500;
          } else if (data.stage === "dropped") {
            target.bubbleText = "😵 Habis jalan-jalan di Mars!";
            target.bubbleUntil = performance.now() + 4200;
          }
        }

        if (data.stage === "beaming") {
          pushChat({
            id: `ufo-${data.playerId}-${Date.now()}`,
            senderId: data.playerId,
            senderName: "🛸 UFO ALERT",
            schoolName: "",
            text: `${data.playerName} lagi AFK dan diculik UFO!`,
            isSystem: true,
            timestamp: Date.now(),
          });
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setConnectionStatus("live");
          if (localVisitor) {
            await channel.track({
              id: localVisitor.id,
              visitor_number: localVisitor.visitor_number,
              name: localVisitor.name,
              school_name: localVisitor.school_name,
              avatar_id: localVisitor.avatar_id,
              x: initialPos.x,
              y: initialPos.y,
              dir: "down" as FacingDir,
              visitedCount: localVisitor.visited_zones.length,
              mapId: "overworld" as WorldMapId,
            });
          }
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnectionStatus("error");
        }
      });

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
    // Only reconnect if visitor ID changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localVisitor?.id]);

  // Update presence metadata when visited_zones count or mapId changes
  const syncVisitedCount = useCallback(
    (
      x: number,
      y: number,
      dir: FacingDir,
      visitedCount: number,
      mapId: WorldMapId = "overworld"
    ) => {
      if (!localVisitor || !channelRef.current) return;
      channelRef.current.track({
        id: localVisitor.id,
        visitor_number: localVisitor.visitor_number,
        name: localVisitor.name,
        school_name: localVisitor.school_name,
        avatar_id: localVisitor.avatar_id,
        x,
        y,
        dir,
        visitedCount,
        mapId,
      });
    },
    [localVisitor]
  );

  const broadcastMove = useCallback(
    (
      x: number,
      y: number,
      dir: FacingDir,
      isMoving: boolean,
      visitedCount: number,
      force = false,
      mapId: WorldMapId = "overworld"
    ) => {
      if (!localVisitor || !channelRef.current) return;
      const now = performance.now();
      if (!force && now - lastBroadcastRef.current < 65) return; // ~15 Hz
      lastBroadcastRef.current = now;

      channelRef.current.send({
        type: "broadcast",
        event: "move",
        payload: {
          id: localVisitor.id,
          x: Math.round(x),
          y: Math.round(y),
          dir,
          isMoving,
          visitedCount,
          mapId,
        } satisfies MoveBroadcast,
      });
    },
    [localVisitor]
  );

  const broadcastChat = useCallback(
    (rawText: string, emote?: "wave" | "jump" | "hello"): string | null => {
      if (!localVisitor) return null;
      const text = sanitizeChatText(rawText);
      if (!text) return null;

      const msg: ChatBroadcast = {
        id: `${localVisitor.id}-${Date.now()}`,
        senderId: localVisitor.id,
        senderName: localVisitor.name,
        schoolName: localVisitor.school_name,
        text,
        emote,
        timestamp: Date.now(),
      };

      pushChat({
        id: msg.id,
        senderId: msg.senderId,
        senderName: msg.senderName,
        schoolName: msg.schoolName,
        text: msg.text,
        timestamp: msg.timestamp,
      });

      channelRef.current?.send({
        type: "broadcast",
        event: "chat",
        payload: msg,
      });

      return text;
    },
    [localVisitor, pushChat]
  );

  const broadcastInteraction = useCallback(
    (
      type: PlayerInteractionType,
      targetPlayer: { id: string; name: string },
      summaryText: string
    ) => {
      if (!localVisitor) return;
      const payload: PlayerInteractionBroadcast = {
        id: `int-${localVisitor.id}-${Date.now()}`,
        type,
        fromId: localVisitor.id,
        fromName: localVisitor.name,
        toId: targetPlayer.id,
        toName: targetPlayer.name,
        summaryText,
        timestamp: Date.now(),
      };

      pushChat({
        id: payload.id,
        senderId: payload.fromId,
        senderName: payload.fromName,
        schoolName: "",
        text: summaryText,
        isSystem: true,
        timestamp: payload.timestamp,
      });

      channelRef.current?.send({
        type: "broadcast",
        event: "interact",
        payload,
      });
    },
    [localVisitor, pushChat]
  );

  const broadcastUfo = useCallback(
    (stage: UfoStage, x: number, y: number) => {
      if (!localVisitor || !channelRef.current) return;
      channelRef.current.send({
        type: "broadcast",
        event: "ufo",
        payload: {
          playerId: localVisitor.id,
          playerName: localVisitor.name,
          stage,
          x: Math.round(x),
          y: Math.round(y),
        } satisfies UfoStateBroadcast,
      });
    },
    [localVisitor]
  );

  return {
    remotePlayersRef,
    onlineCount,
    connectionStatus,
    chatMessages,
    broadcastMove,
    broadcastChat,
    broadcastInteraction,
    broadcastUfo,
    syncVisitedCount,
  };
}
