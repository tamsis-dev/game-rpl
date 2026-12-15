"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Gem,
  Hand,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  PartyPopper,
  Radio,
  Rocket,
  Send,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { DivisionId, Visitor } from "@/types/visitor";
import { DIVISIONS, VIP_THRESHOLD } from "@/data/divisions";
import { supabase } from "@/lib/supabase";
import { formatVisitorNumber } from "@/lib/validators";
import {
  BUILDINGS,
  BuildingZone,
  DASH_SPEED_MULT,
  findNearbyBuilding,
  findNearbySecret,
  getLevelFromXp,
  moveWithCollisions,
  ORB_PICKUP_RADIUS,
  PLAYER_INTERACT_RADIUS,
  PLAYER_SPEED,
  SecretId,
  SPAWN_POINT,
  TYPING_ARENA,
  WORLD_HEIGHT,
  WORLD_ORBS,
  WORLD_SECRETS,
  WORLD_WIDTH,
  WorldSecret,
} from "@/game/worldData";
import {
  findNearbyPortal,
  findNearbyStage,
  getInteriorMapForDivision,
  getMapDimensions,
  moveInSubWorld,
  OVERWORLD_PORTALS,
  StageStation,
  SUB_WORLDS,
  WorldMapId,
  WorldPortal,
} from "@/game/mapsData";
import {
  FacingDir,
  renderRpgWorld,
  UfoStage,
  WorldParticle,
  WorldPlayer,
} from "@/game/renderWorld";
import {
  PlayerInteractionBroadcast,
  PlayerInteractionType,
  useMultiplayerWorld,
} from "@/game/useMultiplayerWorld";
import {
  playCoinSound,
  playDashSound,
  playEmoteSound,
  playHighFiveSound,
  playInteractSound,
  playSecretSound,
  playUfoSound,
  playVipFanfare,
  setSoundMuted,
} from "@/game/soundFx";
import { AvatarArt } from "./AvatarArt";
import { VisitorPassCard } from "./VisitorPassCard";
import { DivisionDetailModal } from "./DivisionDetailModal";
import { FastTypingModal } from "./FastTypingModal";

interface RpgWorldCanvasProps {
  visitor: Visitor;
  onVisitorChange: (updater: (prev: Visitor | null) => Visitor | null) => void;
  onLogout: () => void;
}

const EMOTE_COOLDOWN_MS = 1800;
const DASH_DURATION_MS = 420;
const DASH_COOLDOWN_MS = 1800;
const AFK_UFO_TIMEOUT_MS = 25000; // 25 seconds idle triggers UFO abduction!

export function RpgWorldCanvas({
  visitor,
  onVisitorChange,
  onLogout,
}: RpgWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const localPlayerRef = useRef<WorldPlayer>({
    id: visitor.id,
    visitor_number: visitor.visitor_number,
    name: visitor.name,
    school_name: visitor.school_name,
    avatar_id: visitor.avatar_id,
    x: SPAWN_POINT.x + ((visitor.visitor_number % 5) - 2) * 28,
    y: SPAWN_POINT.y + ((visitor.visitor_number % 3) - 1) * 24,
    targetX: SPAWN_POINT.x,
    targetY: SPAWN_POINT.y,
    dir: "down",
    isMoving: false,
    visitedCount: visitor.visited_zones.length,
    isLocal: true,
  });

  const cameraRef = useRef({
    x: localPlayerRef.current.x,
    y: localPlayerRef.current.y,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const joystickVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const tapTargetRef = useRef<{ x: number; y: number } | null>(null);
  const visitedZonesRef = useRef<DivisionId[]>(visitor.visited_zones);
  const nearbyBuildingRef = useRef<BuildingZone | null>(null);
  const nearbySecretRef = useRef<WorldSecret | null>(null);
  const nearbyPortalRef = useRef<WorldPortal | null>(null);
  const nearbyStageRef = useRef<StageStation | null>(null);
  const nearbyTypingRef = useRef<boolean>(false);
  const currentMapRef = useRef<WorldMapId>("overworld");
  const completedStagesRef = useRef<Set<string>>(new Set());
  const discoveredSecretsRef = useRef<Set<SecretId>>(new Set());
  const collectedOrbsRef = useRef<Set<string>>(new Set());
  const particlesRef = useRef<WorldParticle[]>([]);
  const dashUntilRef = useRef<number>(0);
  const dashCooldownRef = useRef<number>(0);
  const lastActivityRef = useRef<number>(performance.now());
  const ufoPhaseStartRef = useRef<number>(0);

  // UI state
  const [currentMap, setCurrentMap] = useState<WorldMapId>("overworld");
  const [nearbyBuilding, setNearbyBuilding] = useState<BuildingZone | null>(
    null
  );
  const [nearbySecret, setNearbySecret] = useState<WorldSecret | null>(null);
  const [nearbyPortal, setNearbyPortal] = useState<WorldPortal | null>(null);
  const [nearbyStage, setNearbyStage] = useState<StageStation | null>(null);
  const [nearbyTyping, setNearbyTyping] = useState<boolean>(false);
  const [showTypingModal, setShowTypingModal] = useState<boolean>(false);
  const showTypingModalRef = useRef<boolean>(false);
  showTypingModalRef.current = showTypingModal;
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingZone | null>(
    null
  );
  const [selectedSecret, setSelectedSecret] = useState<WorldSecret | null>(
    null
  );
  const [selectedStage, setSelectedStage] = useState<StageStation | null>(null);
  const [completedStagesCount, setCompletedStagesCount] = useState<number>(0);
  const [selectedRemotePlayer, setSelectedRemotePlayer] = useState<{
    id: string;
    name: string;
    school_name: string;
  } | null>(null);
  const [discoveredCount, setDiscoveredCount] = useState<number>(0);
  const [ufoBannerText, setUfoBannerText] = useState<string | null>(null);
  const [solvedQuizzes, setSolvedQuizzes] = useState<DivisionId[]>([]);
  const [xp, setXp] = useState<number>(visitor.visited_zones.length * 30);
  const [orbsCollected, setOrbsCollected] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [showVipCelebration, setShowVipCelebration] = useState<boolean>(false);

  const [showPassModal, setShowPassModal] = useState(false);
  const [showQuestGuide, setShowQuestGuide] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [emoteCooldownUntil, setEmoteCooldownUntil] = useState(0);
  const [joystickKnob, setJoystickKnob] = useState({ x: 0, y: 0 });
  const [minimapTick, setMinimapTick] = useState(0);

  // Particle helper
  const spawnBurst = useCallback(
    (
      x: number,
      y: number,
      colors: string[],
      count = 14,
      floatingText?: string
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 55 + Math.random() * 95;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          color: colors[i % colors.length],
          size: 4 + Math.random() * 3.5,
          life: 0.65 + Math.random() * 0.25,
          maxLife: 0.85,
        });
      }
      if (floatingText) {
        particlesRef.current.push({
          x,
          y: y - 24,
          vx: 0,
          vy: -42,
          color: "#FDE047",
          size: 13,
          life: 1.15,
          maxLife: 1.15,
          text: floatingText,
        });
      }
    },
    []
  );

  // Collapse minimap by default on narrow phones (< 420px)
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 420) {
      setShowMinimap(false);
    }
  }, []);

  useEffect(() => {
    visitedZonesRef.current = visitor.visited_zones;
    localPlayerRef.current.visitedCount = visitor.visited_zones.length;
  }, [visitor.visited_zones]);

  const handleIncomingInteraction = useCallback(
    (event: PlayerInteractionBroadcast) => {
      const pNow = performance.now();
      const isMeTarget = event.toId === visitor.id;
      const targetPos = isMeTarget
        ? { x: localPlayerRef.current.x, y: localPlayerRef.current.y }
        : remotePlayersRef.current.get(event.toId);

      if (targetPos) {
        const colors =
          event.type === "highfive"
            ? ["#FACC15", "#F472B6", "#38BDF8"]
            : event.type === "confetti"
              ? ["#F43F5E", "#38BDF8", "#4ADE80", "#FACC15", "#A78BFA"]
              : ["#38BDF8", "#FFFFFF"];
        spawnBurst(
          targetPos.x,
          targetPos.y - 12,
          colors,
          event.type === "confetti" ? 26 : 16,
          isMeTarget && event.type === "highfive" ? "+15 XP TOS!" : undefined
        );
      }

      if (isMeTarget) {
        localPlayerRef.current.bubbleText = event.summaryText;
        localPlayerRef.current.bubbleUntil = pNow + 4200;
        if (event.type === "highfive") {
          localPlayerRef.current.jumpUntil = pNow + 700;
          playHighFiveSound();
          setXp((prev) => prev + 15);
        } else if (event.type === "confetti") {
          localPlayerRef.current.jumpUntil = pNow + 700;
          playEmoteSound();
        } else {
          playEmoteSound();
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spawnBurst, visitor.id]
  );

  const {
    remotePlayersRef,
    onlineCount,
    connectionStatus,
    chatMessages,
    broadcastMove,
    broadcastChat,
    broadcastInteraction,
    broadcastUfo,
    syncVisitedCount,
  } = useMultiplayerWorld({
    localVisitor: visitor,
    initialPos: {
      x: localPlayerRef.current.x,
      y: localPlayerRef.current.y,
    },
    onInteraction: handleIncomingInteraction,
  });

  const markActivity = useCallback(() => {
    lastActivityRef.current = performance.now();
  }, []);

  const teleportToMap = useCallback(
    (targetMap: WorldMapId, targetX: number, targetY: number, bubble?: string) => {
      markActivity();
      playSecretSound();
      currentMapRef.current = targetMap;
      setCurrentMap(targetMap);
      tapTargetRef.current = null;
      nearbyBuildingRef.current = null;
      nearbySecretRef.current = null;
      nearbyPortalRef.current = null;
      nearbyStageRef.current = null;
      setNearbyBuilding(null);
      setNearbySecret(null);
      setNearbyPortal(null);
      setNearbyStage(null);
      setSelectedRemotePlayer(null);

      const player = localPlayerRef.current;
      player.x = targetX;
      player.y = targetY;
      player.mapId = targetMap;
      player.ufoStage = "none";
      setUfoBannerText(null);
      cameraRef.current.x = targetX;
      cameraRef.current.y = targetY;

      if (bubble) {
        player.bubbleText = bubble;
        player.bubbleUntil = performance.now() + 3600;
      }

      spawnBurst(
        targetX,
        targetY,
        ["#38BDF8", "#A855F7", "#4ADE80", "#FFFFFF"],
        22
      );
      syncVisitedCount(
        targetX,
        targetY,
        player.dir,
        player.visitedCount,
        targetMap
      );
      broadcastMove(
        targetX,
        targetY,
        player.dir,
        false,
        player.visitedCount,
        true,
        targetMap
      );
    },
    [broadcastMove, markActivity, spawnBurst, syncVisitedCount]
  );

  const handleUsePortal = useCallback(
    (portal: WorldPortal) => {
      const bubble =
        portal.targetMap === "overworld"
          ? "🌀 Kembali ke Kampus RPL!"
          : `${portal.emoji} Masuk ke ${portal.label}!`;
      teleportToMap(portal.targetMap, portal.targetX, portal.targetY, bubble);
    },
    [teleportToMap]
  );

  const handleEnterBuilding = useCallback(
    (building: BuildingZone) => {
      const interiorId = getInteriorMapForDivision(building.divisionId);
      const sub = SUB_WORLDS[interiorId as Exclude<WorldMapId, "overworld">];
      teleportToMap(
        interiorId,
        sub.spawnX,
        sub.spawnY,
        `🚪 Masuk ${building.division.shortName}!`
      );

      // Also mark division visited on entry if not yet visited
      if (!visitedZonesRef.current.includes(building.divisionId)) {
        const prevCount = visitedZonesRef.current.length;
        const nextVisited: DivisionId[] = [
          ...visitedZonesRef.current,
          building.divisionId,
        ];
        visitedZonesRef.current = nextVisited;
        localPlayerRef.current.visitedCount = nextVisited.length;
        setXp((prev) => prev + 30);

        if (prevCount < VIP_THRESHOLD && nextVisited.length >= VIP_THRESHOLD) {
          setTimeout(() => {
            playVipFanfare();
            setShowVipCelebration(true);
          }, 500);
        }

        const nowIso = new Date().toISOString();
        onVisitorChange((prev) =>
          prev
            ? {
                ...prev,
                current_zone: building.divisionId,
                visited_zones: nextVisited,
                last_action: `enter:${building.divisionId}`,
                action_updated_at: nowIso,
              }
            : prev
        );
        supabase
          .from("visitors")
          .update({
            current_zone: building.divisionId,
            visited_zones: nextVisited,
            last_action: `enter:${building.divisionId}`,
            action_updated_at: nowIso,
          })
          .eq("id", visitor.id);
      }
    },
    [onVisitorChange, teleportToMap, visitor.id]
  );

  const handleInteractStage = useCallback(
    (stage: StageStation) => {
      markActivity();
      setSelectedStage(stage);
      const isNew = !completedStagesRef.current.has(stage.id);
      if (isNew) {
        completedStagesRef.current.add(stage.id);
        setCompletedStagesCount(completedStagesRef.current.size);
        setXp((prev) => prev + stage.xp);
        playCoinSound();
        spawnBurst(
          stage.x,
          stage.y - 10,
          [stage.accentHex, "#FACC15", "#FFFFFF"],
          20,
          `+${stage.xp} XP STAGE ${stage.stageNumber}!`
        );

        // Check if all 3 stages in current sub-world are complete!
        const mapId = currentMapRef.current;
        if (mapId !== "overworld") {
          const allStages = SUB_WORLDS[mapId].stages;
          if (allStages.every((s) => completedStagesRef.current.has(s.id))) {
            setXp((prev) => prev + 30);
            playVipFanfare();
            spawnBurst(
              localPlayerRef.current.x,
              localPlayerRef.current.y - 16,
              ["#FACC15", "#4ADE80", "#38BDF8", "#F472B6"],
              30,
              "+30 XP ROOM MASTER!"
            );
          }
        }
      } else {
        playInteractSound();
      }
    },
    [markActivity, spawnBurst]
  );

  const triggerUfoAbductionNow = useCallback(() => {
    const now = performance.now();
    const player = localPlayerRef.current;
    if (player.ufoStage && player.ufoStage !== "none") return;
    player.ufoStage = "approaching";
    player.ufoStartedAt = now;
    ufoPhaseStartRef.current = now;
    player.bubbleText = "👀 Eh, suara apa di atas...?";
    player.bubbleUntil = now + 2200;
    setUfoBannerText("🛸 UFO TERDETEKSI! Gerak sekarang untuk kabur!");
    broadcastUfo("approaching", player.x, player.y);
  }, [broadcastUfo]);

  const handleInteractSecret = useCallback(
    (secret: WorldSecret) => {
      markActivity();
      setSelectedSecret(secret);
      const isNew = !discoveredSecretsRef.current.has(secret.id);
      if (isNew) {
        discoveredSecretsRef.current.add(secret.id);
        setDiscoveredCount(discoveredSecretsRef.current.size);
        setXp((prev) => prev + secret.xp);
        playSecretSound();
        spawnBurst(
          secret.x,
          secret.y - 10,
          [secret.accentHex, "#FACC15", "#FFFFFF", "#38BDF8"],
          28,
          `+${secret.xp} XP RAHASIA!`
        );
        localPlayerRef.current.bubbleText = secret.bubbleText;
        localPlayerRef.current.bubbleUntil = performance.now() + 4500;
        broadcastChat(secret.bubbleText);
      } else {
        playInteractSound();
      }
    },
    [broadcastChat, markActivity, spawnBurst]
  );

  const handlePlayerInteraction = useCallback(
    (type: PlayerInteractionType) => {
      if (!selectedRemotePlayer) return;
      markActivity();
      const now = performance.now();
      let summaryText = "";

      if (type === "highfive") {
        summaryText = `🙌 ${visitor.name} & ${selectedRemotePlayer.name} TOS!`;
        playHighFiveSound();
        setXp((prev) => prev + 15);
        localPlayerRef.current.jumpUntil = now + 700;
        spawnBurst(
          localPlayerRef.current.x,
          localPlayerRef.current.y - 14,
          ["#FACC15", "#F472B6", "#38BDF8"],
          18,
          "+15 XP TOS!"
        );
      } else if (type === "confetti") {
        summaryText = `🎉 ${visitor.name} lempar konfeti ke ${selectedRemotePlayer.name}!`;
        playEmoteSound();
        const rp = remotePlayersRef.current.get(selectedRemotePlayer.id);
        if (rp) {
          spawnBurst(
            rp.x,
            rp.y - 14,
            ["#F43F5E", "#38BDF8", "#4ADE80", "#FACC15", "#A78BFA"],
            26
          );
        }
      } else if (type === "rps") {
        const hands = ["✊ Batu", "✌️ Gunting", "✋ Kertas"];
        const myIdx = Math.floor(Math.random() * 3);
        const theirIdx = Math.floor(Math.random() * 3);
        let result = "Seri!";
        if ((myIdx === 0 && theirIdx === 1) || (myIdx === 1 && theirIdx === 2) || (myIdx === 2 && theirIdx === 0)) {
          result = `${visitor.name} menang!`;
        } else if (myIdx !== theirIdx) {
          result = `${selectedRemotePlayer.name} menang!`;
        }
        summaryText = `🎲 Suit: ${hands[myIdx]} vs ${hands[theirIdx]} — ${result}`;
        playHighFiveSound();
      } else {
        summaryText = `👋 Hai ${selectedRemotePlayer.name}, salam kenal!`;
        playEmoteSound();
      }

      localPlayerRef.current.bubbleText = summaryText;
      localPlayerRef.current.bubbleUntil = now + 4200;
      broadcastInteraction(type, selectedRemotePlayer, summaryText);
    },
    [
      broadcastInteraction,
      markActivity,
      remotePlayersRef,
      selectedRemotePlayer,
      spawnBurst,
      visitor.name,
    ]
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const triggerDash = useCallback(() => {
    const now = performance.now();
    if (now < dashCooldownRef.current) return;
    dashUntilRef.current = now + DASH_DURATION_MS;
    dashCooldownRef.current = now + DASH_COOLDOWN_MS;
    playDashSound();
    spawnBurst(
      localPlayerRef.current.x,
      localPlayerRef.current.y + 8,
      ["#38BDF8", "#E0F2FE", "#60A5FA"],
      10
    );
  }, [spawnBurst]);

  const handleInteractBuilding = useCallback(
    async (building: BuildingZone) => {
      playInteractSound();
      setSelectedBuilding(building);

      const prevCount = visitedZonesRef.current.length;
      const alreadyVisited = visitedZonesRef.current.includes(
        building.divisionId
      );
      const nextVisited: DivisionId[] = alreadyVisited
        ? visitedZonesRef.current
        : [...visitedZonesRef.current, building.divisionId];

      const nowIso = new Date().toISOString();

      if (!alreadyVisited) {
        visitedZonesRef.current = nextVisited;
        localPlayerRef.current.visitedCount = nextVisited.length;
        setXp((prev) => prev + 30);

        spawnBurst(
          localPlayerRef.current.x,
          localPlayerRef.current.y - 10,
          [building.division.accentHex, "#FACC15", "#FFFFFF"],
          18,
          "+30 XP STAMP!"
        );

        const bubble = `✨ Kunjungi ${building.division.shortName}!`;
        localPlayerRef.current.bubbleText = bubble;
        localPlayerRef.current.bubbleUntil = performance.now() + 3800;
        broadcastChat(bubble);

        syncVisitedCount(
          localPlayerRef.current.x,
          localPlayerRef.current.y,
          localPlayerRef.current.dir,
          nextVisited.length
        );

        // Trigger VIP Explorer celebration exactly when reaching threshold!
        if (prevCount < VIP_THRESHOLD && nextVisited.length >= VIP_THRESHOLD) {
          setTimeout(() => {
            playVipFanfare();
            setShowVipCelebration(true);
            spawnBurst(
              localPlayerRef.current.x,
              localPlayerRef.current.y - 10,
              ["#FACC15", "#F59E0B", "#FEF08A", "#FFFFFF"],
              30,
              "★ VIP UNLOCKED!"
            );
          }, 500);
        }
      }

      onVisitorChange((prev) =>
        prev
          ? {
              ...prev,
              current_zone: building.divisionId,
              visited_zones: nextVisited,
              last_action: `visit:${building.divisionId}`,
              action_updated_at: nowIso,
            }
          : prev
      );

      await supabase
        .from("visitors")
        .update({
          current_zone: building.divisionId,
          visited_zones: nextVisited,
          last_action: `visit:${building.divisionId}`,
          action_updated_at: nowIso,
        })
        .eq("id", visitor.id);
    },
    [broadcastChat, onVisitorChange, spawnBurst, syncVisitedCount, visitor.id]
  );

  const handleQuizSolved = useCallback(
    (divisionId: DivisionId) => {
      setSolvedQuizzes((prev) => {
        if (prev.includes(divisionId)) return prev;
        setXp((x) => x + 50);
        spawnBurst(
          localPlayerRef.current.x,
          localPlayerRef.current.y - 12,
          ["#34D399", "#FACC15", "#38BDF8", "#F472B6"],
          24,
          "+50 XP QUIZ!"
        );
        return [...prev, divisionId];
      });
    },
    [spawnBurst]
  );

  const handleEmote = useCallback(
    async (
      type: "wave" | "jump" | "hello",
      text: string,
      colors: string[]
    ) => {
      markActivity();
      const now = Date.now();
      if (now < emoteCooldownUntil) return;
      setEmoteCooldownUntil(now + EMOTE_COOLDOWN_MS);
      playEmoteSound();

      const clean = broadcastChat(text, type);
      if (clean) {
        const pNow = performance.now();
        localPlayerRef.current.bubbleText = clean;
        localPlayerRef.current.bubbleUntil = pNow + 4000;
        if (type === "jump") {
          localPlayerRef.current.jumpUntil = pNow + 700;
        }
        spawnBurst(
          localPlayerRef.current.x,
          localPlayerRef.current.y - 16,
          colors,
          12
        );
      }

      await supabase
        .from("visitors")
        .update({
          last_action: type,
          action_updated_at: new Date().toISOString(),
        })
        .eq("id", visitor.id);
    },
    [broadcastChat, emoteCooldownUntil, spawnBurst, visitor.id]
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    markActivity();
    const clean = broadcastChat(chatInput);
    if (!clean) return;
    playEmoteSound();
    localPlayerRef.current.bubbleText = clean;
    localPlayerRef.current.bubbleUntil = performance.now() + 4500;
    setChatInput("");
  };

  const handleGuideToBuilding = (b: BuildingZone) => {
    if (currentMapRef.current !== "overworld") {
      teleportToMap(
        "overworld",
        b.npcX,
        b.npcY + 54,
        `🧭 Menuju ${b.division.shortName}!`
      );
    } else {
      tapTargetRef.current = { x: b.npcX, y: b.npcY + 46 };
    }
    setShowQuestGuide(false);
  };

  // Keyboard listeners (WASD / Arrows / E / Space / Shift for Dash)
  useEffect(() => {
    const isTyping = () => {
      const tag = document.activeElement?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping()) return;
      const key = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(key)
      ) {
        e.preventDefault();
        tapTargetRef.current = null;
        keysRef.current.add(key);
      } else if (key === "shift") {
        markActivity();
        triggerDash();
      } else if (key === "e" || key === " ") {
        if (nearbyTypingRef.current) {
          e.preventDefault();
          markActivity();
          setShowTypingModal(true);
        } else if (nearbyPortalRef.current) {
          e.preventDefault();
          handleUsePortal(nearbyPortalRef.current);
        } else if (nearbyStageRef.current) {
          e.preventDefault();
          handleInteractStage(nearbyStageRef.current);
        } else if (nearbyBuildingRef.current) {
          e.preventDefault();
          markActivity();
          handleEnterBuilding(nearbyBuildingRef.current);
        } else if (nearbySecretRef.current) {
          e.preventDefault();
          handleInteractSecret(nearbySecretRef.current);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [
    handleEnterBuilding,
    handleInteractSecret,
    handleInteractStage,
    handleUsePortal,
    markActivity,
    triggerDash,
  ]);

  const getZoomForViewport = (vw: number) => {
    if (vw < 480) return 0.78;
    if (vw < 768) return 0.9;
    return 1;
  };

  // Main 60 FPS Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let wasMoving = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const player = localPlayerRef.current;
      let vx = joystickVecRef.current.x;
      let vy = joystickVecRef.current.y;

      const keys = keysRef.current;
      if (keys.has("w") || keys.has("arrowup")) vy -= 1;
      if (keys.has("s") || keys.has("arrowdown")) vy += 1;
      if (keys.has("a") || keys.has("arrowleft")) vx -= 1;
      if (keys.has("d") || keys.has("arrowright")) vx += 1;

      if (vx === 0 && vy === 0 && tapTargetRef.current) {
        const dx = tapTargetRef.current.x - player.x;
        const dy = tapTargetRef.current.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 12) {
          vx = dx / dist;
          vy = dy / dist;
        } else {
          tapTargetRef.current = null;
        }
      }

      const mag = Math.hypot(vx, vy);
      const moving = mag > 0.08;
      const ufoStage: UfoStage = player.ufoStage ?? "none";
      const isLockedInUfo = ufoStage === "carrying" || ufoStage === "dropped";
      const isDashing = now < dashUntilRef.current;
      const speed = isDashing ? PLAYER_SPEED * DASH_SPEED_MULT : PLAYER_SPEED;

      if (moving && !isLockedInUfo) {
        lastActivityRef.current = now;

        // Escape UFO if player moves during approaching or beaming!
        if (ufoStage === "approaching" || ufoStage === "beaming") {
          player.ufoStage = "none";
          player.bubbleText = "🏃 Berhasil kabur dari UFO!";
          player.bubbleUntil = now + 3500;
          setUfoBannerText(null);
          broadcastUfo("none", player.x, player.y);
          spawnBurst(player.x, player.y, ["#38BDF8", "#4ADE80", "#FFFFFF"], 14);
        }

        const normX = mag > 1 ? vx / mag : vx;
        const normY = mag > 1 ? vy / mag : vy;
        const activeMap = currentMapRef.current;
        const next =
          activeMap === "overworld"
            ? moveWithCollisions(
                player.x,
                player.y,
                normX * speed * dt,
                normY * speed * dt
              )
            : moveInSubWorld(
                activeMap,
                player.x,
                player.y,
                normX * speed * dt,
                normY * speed * dt
              );

        if (
          tapTargetRef.current &&
          Math.hypot(next.x - player.x, next.y - player.y) < 0.5
        ) {
          tapTargetRef.current = null;
        }

        player.x = next.x;
        player.y = next.y;

        if (isDashing && Math.random() < 0.65) {
          particlesRef.current.push({
            x: player.x,
            y: player.y + 8,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 20,
            color: "#38BDF8",
            size: 5,
            life: 0.28,
            maxLife: 0.28,
          });
        }

        let dir: FacingDir = player.dir;
        if (Math.abs(normX) > Math.abs(normY)) {
          dir = normX < 0 ? "left" : "right";
        } else {
          dir = normY < 0 ? "up" : "down";
        }
        player.dir = dir;
        player.isMoving = true;
        broadcastMove(
          player.x,
          player.y,
          player.dir,
          true,
          player.visitedCount,
          false,
          activeMap
        );
      } else {
        player.isMoving = false;
        if (wasMoving) {
          broadcastMove(
            player.x,
            player.y,
            player.dir,
            false,
            player.visitedCount,
            true,
            currentMapRef.current
          );
        }
      }
      wasMoving = moving && !isLockedInUfo;

      // ================= AFK UFO ABDUCTION STATE MACHINE =================
      if (showTypingModalRef.current) {
        lastActivityRef.current = now;
      }
      const currentUfo = player.ufoStage ?? "none";
      if (currentUfo === "none") {
        if (now - lastActivityRef.current >= AFK_UFO_TIMEOUT_MS) {
          player.ufoStage = "approaching";
          player.ufoStartedAt = now;
          ufoPhaseStartRef.current = now;
          player.bubbleText = "👀 Eh, suara apa di atas...?";
          player.bubbleUntil = now + 2200;
          setUfoBannerText("🛸 UFO TERDETEKSI! Gerak sekarang untuk kabur!");
          broadcastUfo("approaching", player.x, player.y);
        }
      } else {
        const phaseElapsed = now - ufoPhaseStartRef.current;
        if (currentUfo === "approaching" && phaseElapsed > 1800) {
          player.ufoStage = "beaming";
          player.ufoStartedAt = now;
          ufoPhaseStartRef.current = now;
          playUfoSound();
          player.bubbleText = "👽 TOLONG! Lagi AFK diculik UFO!";
          player.bubbleUntil = now + 4000;
          setUfoBannerText("👽 KAMU SEDANG DICULIK UFO! Gerak untuk lepas!");
          broadcastUfo("beaming", player.x, player.y);
        } else if (currentUfo === "beaming" && phaseElapsed > 3600) {
          player.ufoStage = "carrying";
          player.ufoStartedAt = now;
          ufoPhaseStartRef.current = now;
          setUfoBannerText("🛸 UFO membawamu jalan-jalan ke luar angkasa...");
          broadcastUfo("carrying", player.x, player.y);
        } else if (currentUfo === "carrying" && phaseElapsed > 2600) {
          // Drop player safely near Alun-Alun Spawn Plaza
          const dropX = SPAWN_POINT.x + (Math.random() - 0.5) * 180;
          const dropY = SPAWN_POINT.y + (Math.random() - 0.5) * 90;
          player.x = dropX;
          player.y = dropY;
          player.ufoStage = "dropped";
          player.ufoStartedAt = now;
          ufoPhaseStartRef.current = now;
          player.bubbleText = "😵 Habis diculik UFO! Jangan AFK lama-lama!";
          player.bubbleUntil = now + 4500;
          setUfoBannerText(null);
          spawnBurst(
            dropX,
            dropY,
            ["#4ADE80", "#38BDF8", "#FACC15", "#FFFFFF"],
            22,
            "🛸 DROPPED!"
          );
          broadcastMove(dropX, dropY, player.dir, false, player.visitedCount, true);
          broadcastUfo("dropped", dropX, dropY);
        } else if (currentUfo === "dropped" && phaseElapsed > 1600) {
          player.ufoStage = "none";
          lastActivityRef.current = now;
          broadcastUfo("none", player.x, player.y);
        }
      }

      // Collectible Tech Crystal pickup check (works in Overworld & Sub-worlds!)
      const activeMapForLoop = currentMapRef.current;
      const activeOrbs =
        activeMapForLoop === "overworld"
          ? WORLD_ORBS
          : SUB_WORLDS[activeMapForLoop].orbs;
      for (const orb of activeOrbs) {
        if (collectedOrbsRef.current.has(orb.id)) continue;
        if (Math.hypot(player.x - orb.x, player.y - orb.y) < ORB_PICKUP_RADIUS) {
          collectedOrbsRef.current.add(orb.id);
          playCoinSound();
          setOrbsCollected(collectedOrbsRef.current.size);
          setXp((prev) => prev + orb.xp);
          spawnBurst(
            orb.x,
            orb.y,
            [orb.color, "#FFFFFF", "#FDE047"],
            12,
            `+${orb.xp} XP`
          );
        }
      }

      // Update particles
      const aliveParticles: WorldParticle[] = [];
      for (const p of particlesRef.current) {
        p.life -= dt;
        if (p.life > 0) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (!p.text) p.vy += 120 * dt; // subtle gravity on sparks
          aliveParticles.push(p);
        }
      }
      particlesRef.current = aliveParticles;

      const allPlayers: WorldPlayer[] = [player];
      for (const rp of remotePlayersRef.current.values()) {
        rp.x += (rp.targetX - rp.x) * Math.min(1, dt * 12);
        rp.y += (rp.targetY - rp.y) * Math.min(1, dt * 12);
        if (Math.hypot(rp.targetX - rp.x, rp.targetY - rp.y) < 1.2) {
          rp.isMoving = false;
        }
        if ((rp.mapId ?? "overworld") === activeMapForLoop) {
          allPlayers.push(rp);
        }
      }

      cameraRef.current.x +=
        (player.x - cameraRef.current.x) * Math.min(1, dt * 8);
      cameraRef.current.y +=
        (player.y - cameraRef.current.y) * Math.min(1, dt * 8);

      const near =
        activeMapForLoop === "overworld"
          ? findNearbyBuilding(player.x, player.y)
          : null;
      if (near?.divisionId !== nearbyBuildingRef.current?.divisionId) {
        nearbyBuildingRef.current = near;
        setNearbyBuilding(near);
      }

      const nearSec =
        activeMapForLoop === "overworld"
          ? findNearbySecret(player.x, player.y)
          : null;
      if (nearSec?.id !== nearbySecretRef.current?.id) {
        nearbySecretRef.current = nearSec;
        setNearbySecret(nearSec);
      }

      const nearPort = findNearbyPortal(activeMapForLoop, player.x, player.y);
      if (nearPort?.id !== nearbyPortalRef.current?.id) {
        nearbyPortalRef.current = nearPort;
        setNearbyPortal(nearPort);
      }

      const nearStg = findNearbyStage(activeMapForLoop, player.x, player.y);
      if (nearStg?.id !== nearbyStageRef.current?.id) {
        nearbyStageRef.current = nearStg;
        setNearbyStage(nearStg);
      }

      const nearTyp =
        activeMapForLoop === "overworld" &&
        Math.hypot(player.x - TYPING_ARENA.x, player.y - TYPING_ARENA.y) <
          TYPING_ARENA.radius;
      if (nearTyp !== nearbyTypingRef.current) {
        nearbyTypingRef.current = nearTyp;
        setNearbyTyping(nearTyp);
      }

      // Auto-select closest remote player in the same map within social radius
      let closestRemote: WorldPlayer | null = null;
      let bestRemoteDist = PLAYER_INTERACT_RADIUS;
      for (const rp of remotePlayersRef.current.values()) {
        if ((rp.mapId ?? "overworld") !== activeMapForLoop) continue;
        const d = Math.hypot(player.x - rp.x, player.y - rp.y);
        if (d < bestRemoteDist) {
          bestRemoteDist = d;
          closestRemote = rp;
        }
      }
      if (closestRemote) {
        setSelectedRemotePlayer((prev) =>
          prev?.id === closestRemote!.id
            ? prev
            : {
                id: closestRemote!.id,
                name: closestRemote!.name,
                school_name: closestRemote!.school_name,
              }
        );
      } else {
        setSelectedRemotePlayer((prev) => {
          if (!prev) return null;
          const existing = remotePlayersRef.current.get(prev.id);
          if (
            !existing ||
            (existing.mapId ?? "overworld") !== activeMapForLoop ||
            Math.hypot(player.x - existing.x, player.y - existing.y) > 260
          ) {
            return null;
          }
          return prev;
        });
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      renderRpgWorld({
        ctx,
        canvasWidth: vw,
        canvasHeight: vh,
        mapId: activeMapForLoop,
        players: allPlayers,
        localVisitedZones: visitedZonesRef.current,
        nearbyBuildingId: near?.divisionId ?? null,
        discoveredSecrets: discoveredSecretsRef.current,
        nearbySecretId: nearSec?.id ?? null,
        completedStageIds: completedStagesRef.current,
        nearbyStageId: nearStg?.id ?? null,
        nearbyPortalId: nearPort?.id ?? null,
        nearbyTypingArena: nearTyp,
        selectedPlayerId: closestRemote?.id ?? null,
        collectedOrbIds: collectedOrbsRef.current,
        particles: particlesRef.current,
        cameraMode: "follow",
        cameraX: cameraRef.current.x,
        cameraY: cameraRef.current.y,
        zoom: getZoomForViewport(vw),
        time: now,
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [broadcastMove, broadcastUfo, remotePlayersRef, spawnBurst]);

  useEffect(() => {
    const id = setInterval(() => setMinimapTick((t) => (t + 1) % 1000), 250);
    return () => clearInterval(id);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const activeMap = currentMapRef.current;
    const { width: mapW, height: mapH } = getMapDimensions(activeMap);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const zoom = getZoomForViewport(vw);
    const viewW = vw / zoom;
    const viewH = vh / zoom;
    const camX = Math.max(
      viewW / 2,
      Math.min(mapW - viewW / 2, cameraRef.current.x)
    );
    const camY = Math.max(
      viewH / 2,
      Math.min(mapH - viewH / 2, cameraRef.current.y)
    );
    const tx = viewW >= mapW ? (viewW - mapW) / 2 : viewW / 2 - camX;
    const ty = viewH >= mapH ? (viewH - mapH) / 2 : viewH / 2 - camY;

    const worldX = e.clientX / zoom - tx;
    const worldY = e.clientY / zoom - ty;
    markActivity();

    // 1. Tap on another player in the same map
    for (const rp of remotePlayersRef.current.values()) {
      if ((rp.mapId ?? "overworld") !== activeMap) continue;
      if (Math.hypot(worldX - rp.x, worldY - rp.y) < 38) {
        setSelectedRemotePlayer({
          id: rp.id,
          name: rp.name,
          school_name: rp.school_name,
        });
        playInteractSound();
        return;
      }
    }

    // 2. Tap on nearby Portal
    const portals =
      activeMap === "overworld"
        ? OVERWORLD_PORTALS
        : SUB_WORLDS[activeMap].portals;
    for (const p of portals) {
      if (
        Math.hypot(worldX - p.x, worldY - p.y) < 48 &&
        Math.hypot(localPlayerRef.current.x - p.x, localPlayerRef.current.y - p.y) <
          150
      ) {
        handleUsePortal(p);
        return;
      }
    }

    // 3. Tap on Stage Station inside Sub-worlds / Interiors
    if (activeMap !== "overworld") {
      for (const st of SUB_WORLDS[activeMap].stages) {
        if (
          Math.hypot(worldX - st.x, worldY - st.y) < 54 &&
          Math.hypot(
            localPlayerRef.current.x - st.x,
            localPlayerRef.current.y - st.y
          ) < 160
        ) {
          handleInteractStage(st);
          return;
        }
      }
    } else {
      // 4. Tap on Fast Typing Arena Stage (Overworld)
      if (
        Math.hypot(worldX - TYPING_ARENA.x, worldY - TYPING_ARENA.y) < 65 &&
        Math.hypot(
          localPlayerRef.current.x - TYPING_ARENA.x,
          localPlayerRef.current.y - TYPING_ARENA.y
        ) < 170
      ) {
        setShowTypingModal(true);
        return;
      }

      // 5. Tap on nearby Easter Egg secret (Overworld)
      for (const s of WORLD_SECRETS) {
        if (
          Math.hypot(worldX - s.x, worldY - s.y) < 46 &&
          Math.hypot(
            localPlayerRef.current.x - s.x,
            localPlayerRef.current.y - s.y
          ) < 150
        ) {
          handleInteractSecret(s);
          return;
        }
      }

      // 5. Tap on nearby Division Mentor (Overworld)
      for (const b of BUILDINGS) {
        if (
          Math.hypot(worldX - b.npcX, worldY - b.npcY) < 48 &&
          Math.hypot(
            localPlayerRef.current.x - b.npcX,
            localPlayerRef.current.y - b.npcY
          ) < 150
        ) {
          handleInteractBuilding(b);
          return;
        }
      }
    }

    tapTargetRef.current = { x: worldX, y: worldY };
  };

  // Virtual Joystick Pointer Handlers
  const joystickCenterRef = useRef<{ x: number; y: number } | null>(null);
  const maxJoyDist = 34;

  const handleJoystickStart = (e: React.PointerEvent<HTMLDivElement>) => {
    markActivity();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joystickCenterRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    tapTargetRef.current = null;
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joystickCenterRef.current) return;
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoystickEnd = () => {
    joystickCenterRef.current = null;
    joystickVecRef.current = { x: 0, y: 0 };
    setJoystickKnob({ x: 0, y: 0 });
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const center = joystickCenterRef.current;
    if (!center) return;
    const dx = clientX - center.x;
    const dy = clientY - center.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxJoyDist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    setJoystickKnob({ x: kx, y: ky });
    joystickVecRef.current = {
      x: kx / maxJoyDist,
      y: ky / maxJoyDist,
    };
  };

  const isVip = visitor.visited_zones.length >= VIP_THRESHOLD;
  const levelInfo = useMemo(() => getLevelFromXp(xp), [xp]);
  const xpBarPct = Math.min(
    100,
    Math.round(
      ((xp - levelInfo.prevThreshold) /
        Math.max(1, levelInfo.nextThreshold - levelInfo.prevThreshold)) *
        100
    )
  );

  const minimapPlayers = useMemo(() => {
    void minimapTick;
    return [
      {
        id: visitor.id,
        x: localPlayerRef.current.x,
        y: localPlayerRef.current.y,
        isLocal: true,
      },
      ...Array.from(remotePlayersRef.current.values()).map((p) => ({
        id: p.id,
        x: p.x,
        y: p.y,
        isLocal: false,
      })),
    ];
  }, [minimapTick, remotePlayersRef, visitor.id]);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-slate-950 select-none">
      {/* 60 FPS Open-World RPG Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block h-full w-full cursor-crosshair touch-none"
      />

      {/* ================= UNIFIED TOP HUD STACK (ZERO OVERLAP ON MOBILE) ================= */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-1.5 px-2.5 pt-2.5 sm:px-4 sm:pt-4">
        {/* Row 1: Left Player Pill + Right Utility Buttons */}
        <div className="flex items-start justify-between gap-2">
          {/* Player Profile & Pass Button */}
          <button
            type="button"
            onClick={() => setShowPassModal(true)}
            className={`pointer-events-auto flex min-w-0 max-w-[60vw] sm:max-w-[270px] items-center gap-2 rounded-2xl border-2 px-2 py-1.5 sm:px-3 sm:py-2 text-left backdrop-blur-xl transition active:scale-95 ${
              isVip
                ? "neon-glow-amber border-amber-400 bg-gradient-to-r from-amber-950/90 to-[#140e05]/95 text-amber-100"
                : "neon-panel neon-glow-cyan border-cyan-400/50 text-white"
            }`}
            title="Ketuk untuk melihat Visitor Pass"
          >
            <div
              className={`relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border-2 ${
                isVip
                  ? "border-amber-400 bg-amber-100"
                  : "border-slate-600 bg-slate-800"
              }`}
            >
              <AvatarArt avatarId={visitor.avatar_id} size={32} />
              <span className="absolute -bottom-1 -right-1 rounded-md border border-slate-950 bg-sky-400 px-1 font-mono text-[9px] font-black text-slate-950">
                L{levelInfo.level}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="truncate text-xs sm:text-sm font-extrabold leading-tight">
                  {visitor.name}
                </span>
                <span className="hidden sm:inline-block shrink-0 rounded bg-white/15 px-1 py-0.5 font-mono text-[9px] font-bold">
                  {formatVisitorNumber(visitor.visitor_number)}
                </span>
              </div>

              {/* XP Progress Mini Bar */}
              <div className="mt-1 flex items-center gap-1.5">
                <div className="h-1.5 w-14 sm:w-20 shrink-0 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${xpBarPct}%` }}
                  />
                </div>
                <span className="truncate font-mono text-[9px] font-bold text-sky-300">
                  {xp} XP
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-1 text-[10px] font-bold">
                {isVip ? (
                  <span className="inline-flex items-center gap-1 truncate text-amber-300">
                    <Award className="h-3 w-3 shrink-0" />
                    <span className="truncate">VIP • Klaim Stiker!</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 truncate text-slate-300">
                    <Sparkles className="h-3 w-3 shrink-0 text-amber-400" />
                    <span className="truncate">
                      {visitor.visited_zones.length}/{DIVISIONS.length} Divisi
                    </span>
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Top-Right Compact Controls */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            <div className="neon-panel flex h-9 items-center gap-1 rounded-xl border border-cyan-400/35 px-2 font-mono text-[11px] font-extrabold text-white backdrop-blur-xl">
              <Radio
                className={`h-3 w-3 ${
                  connectionStatus === "live"
                    ? "animate-pulse text-emerald-400"
                    : "text-amber-400"
                }`}
              />
              <Users className="hidden sm:block h-3.5 w-3.5 text-cyan-400" />
              <span>{onlineCount}</span>
            </div>

            {/* Quest Compass Guide Button */}
            <button
              type="button"
              onClick={() => {
                setShowChatDrawer(false);
                setShowQuestGuide((v) => !v);
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border shadow-lg backdrop-blur-xl transition active:scale-95 ${
                showQuestGuide
                  ? "neon-glow-cyan border-cyan-300 bg-gradient-to-br from-cyan-500 to-blue-600 text-white"
                  : "neon-panel border-cyan-400/35 text-cyan-300 hover:border-cyan-300"
              }`}
              title="Peta Quest & Portal IT"
              aria-label="Peta Quest & Portal IT"
            >
              <Compass className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="neon-panel flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 text-slate-200 backdrop-blur-xl hover:border-cyan-300"
              title={muted ? "Nyalakan Suara" : "Matikan Suara"}
              aria-label="Toggle Sound"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
            </button>

            {/* Minimap & Logout buttons shown inline on sm+ screens */}
            <button
              type="button"
              onClick={() => setShowMinimap((v) => !v)}
              className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border shadow-lg backdrop-blur-xl ${
                showMinimap
                  ? "border-cyan-400/70 bg-cyan-950/80 text-cyan-300"
                  : "neon-panel border-slate-700 text-slate-300"
              }`}
              title="Toggle Minimap"
              aria-label="Toggle Minimap"
            >
              <MapIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="neon-panel hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 text-slate-300 backdrop-blur-xl hover:border-rose-400/60 hover:text-rose-200"
              title="Ganti Akun"
              aria-label="Ganti Akun"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Stats Pill + Doorprize Shortcut (Left) + Minimap (Desktop Right) */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="pointer-events-auto flex w-fit items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-slate-200 backdrop-blur-sm">
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Gem className="h-3 w-3 text-cyan-400" />
                  {orbsCollected}/{WORLD_ORBS.length}
                </span>
                <span className="text-slate-600">•</span>
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  {discoveredCount}/{WORLD_SECRETS.length}
                </span>
                <span className="hidden sm:inline text-slate-600">•</span>
                <span className="hidden sm:inline text-amber-300">
                  {levelInfo.title}
                </span>
              </div>

              {/* Direct 1-tap Doorprize Fast Typing Pill (always visible on spawn!) */}
              <button
                type="button"
                onClick={() => {
                  markActivity();
                  setShowTypingModal(true);
                }}
                className="neon-glow-amber pointer-events-auto inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-500/30 to-yellow-500/20 px-2.5 py-1 text-[10px] font-black text-amber-200 backdrop-blur-md transition hover:brightness-110 active:scale-95"
                title="Main Fast Typing untuk Rebutkan Doorprize!"
              >
                <span>🎁 Doorprize Ketik</span>
              </button>
            </div>

            {/* Desktop shortcut hint */}
            <div className="hidden md:inline-flex w-fit items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] text-slate-300">
              <span>WASD: Jalan</span>
              <span>•</span>
              <span>Shift: Dash</span>
              <span>•</span>
              <span>E: Masuk / Interaksi</span>
            </div>
          </div>

          {/* Desktop Minimap (auto-hidden on mobile to prevent clutter) */}
          {showMinimap && currentMap === "overworld" && (
            <div className="pointer-events-auto hidden sm:block relative h-[92px] w-[134px] overflow-hidden rounded-xl border-2 border-slate-700 bg-slate-900/90 shadow-xl backdrop-blur-md">
              {BUILDINGS.map((b) => {
                const visited = visitor.visited_zones.includes(b.divisionId);
                return (
                  <div
                    key={b.divisionId}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm border border-black/60"
                    style={{
                      left: `${(b.npcX / WORLD_WIDTH) * 100}%`,
                      top: `${(b.npcY / WORLD_HEIGHT) * 100}%`,
                      width: 10,
                      height: 8,
                      backgroundColor: b.division.accentHex,
                      opacity: visited ? 0.45 : 1,
                    }}
                    title={b.division.name}
                  />
                );
              })}

              {minimapPlayers.map((p) => (
                <div
                  key={p.id}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                    p.isLocal
                      ? "h-2.5 w-2.5 bg-sky-400 ring-2 ring-white"
                      : "h-1.5 w-1.5 bg-white/85"
                  }`}
                  style={{
                    left: `${(p.x / WORLD_WIDTH) * 100}%`,
                    top: `${(p.y / WORLD_HEIGHT) * 100}%`,
                  }}
                />
              ))}

              {WORLD_SECRETS.map((s) =>
                discoveredSecretsRef.current.has(s.id) ? (
                  <div
                    key={s.id}
                    className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-emerald-400 ring-1 ring-slate-950"
                    style={{
                      left: `${(s.x / WORLD_WIDTH) * 100}%`,
                      top: `${(s.y / WORLD_HEIGHT) * 100}%`,
                    }}
                    title={s.name}
                  />
                ) : null
              )}
            </div>
          )}
        </div>

        {/* Row 3: Contextual Top Banner (UFO Alert OR Active Building/Dimension Bar — never overlaps!) */}
        {ufoBannerText ? (
          <div className="mx-auto w-fit max-w-[94vw]">
            <div className="flex items-center gap-2 rounded-2xl border-2 border-emerald-400 bg-emerald-950/95 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-emerald-200 shadow-2xl animate-pulse backdrop-blur-md">
              <span>{ufoBannerText}</span>
            </div>
          </div>
        ) : currentMap !== "overworld" ? (
          <div className="pointer-events-auto mx-auto w-fit max-w-[94vw]">
            <div className="flex items-center gap-2 rounded-2xl border-2 border-sky-400/70 bg-slate-950/90 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xl backdrop-blur-md">
              <span className="truncate max-w-[180px] sm:max-w-xs text-sky-300">
                {SUB_WORLDS[currentMap].name}
              </span>
              <button
                type="button"
                onClick={() => {
                  const exitPortal = SUB_WORLDS[currentMap].portals[0];
                  if (exitPortal) handleUsePortal(exitPortal);
                }}
                className="shrink-0 rounded-lg bg-sky-500/25 px-2.5 py-1 text-[10px] font-black text-sky-200 hover:bg-sky-500/40 active:scale-95"
              >
                ← Keluar
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* ================= CONTEXTUAL INTERACT PROMPTS (HIDDEN WHEN DRAWER OPEN) ================= */}
      {!showQuestGuide && !showChatDrawer && (
        <>
          {nearbyTyping ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-max max-w-[94vw]">
              <button
                type="button"
                onClick={() => {
                  markActivity();
                  setShowTypingModal(true);
                }}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-cyan-400 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800 animate-bounce"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-base">
                  ⌨️
                </span>
                <div className="text-left min-w-0">
                  <p className="truncate leading-tight">
                    Main Fast Typing RPL!
                  </p>
                  <p className="truncate text-[11px] font-bold text-cyan-300">
                    30 Detik • Simpan Skor &amp; Leaderboard
                  </p>
                </div>
              </button>
            </div>
          ) : nearbyPortal ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-max max-w-[94vw]">
              <button
                type="button"
                onClick={() => handleUsePortal(nearbyPortal)}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-cyan-400 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800 animate-bounce"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-base">
                  {nearbyPortal.emoji}
                </span>
                <div className="text-left min-w-0">
                  <p className="truncate leading-tight">{nearbyPortal.label}</p>
                  <p className="truncate text-[11px] font-bold text-cyan-300">
                    {nearbyPortal.subtitle}
                  </p>
                </div>
              </button>
            </div>
          ) : nearbyStage ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-max max-w-[94vw]">
              <button
                type="button"
                onClick={() => handleInteractStage(nearbyStage)}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-sky-400 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800 animate-bounce"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-400 text-base">
                  {nearbyStage.emoji}
                </span>
                <div className="text-left min-w-0">
                  <p className="truncate leading-tight">{nearbyStage.title}</p>
                  <p className="truncate text-[11px] font-bold text-sky-300">
                    Baca Penjelasan Stage • +{nearbyStage.xp} XP
                  </p>
                </div>
              </button>
            </div>
          ) : nearbyBuilding ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-max max-w-[94vw]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEnterBuilding(nearbyBuilding)}
                  className="flex items-center gap-2 rounded-2xl border-2 border-sky-400 bg-slate-900/95 px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800"
                >
                  <div className="text-left min-w-0">
                    <p className="truncate leading-tight">🚪 Masuk Gedung</p>
                    <p className="truncate text-[10px] font-bold text-sky-300">
                      3 Stage Penjelasan
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleInteractBuilding(nearbyBuilding)}
                  className="flex items-center gap-2 rounded-2xl border-2 border-amber-400 bg-slate-900/95 px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800"
                >
                  <div className="text-left min-w-0">
                    <p className="truncate leading-tight">
                      💬 {nearbyBuilding.npcName}
                    </p>
                    <p
                      className="truncate text-[10px] font-bold"
                      style={{ color: nearbyBuilding.division.badgeTextHex }}
                    >
                      Quiz +50XP
                    </p>
                  </div>
                </button>
              </div>
            </div>
          ) : nearbySecret ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-max max-w-[94vw]">
              <button
                type="button"
                onClick={() => handleInteractSecret(nearbySecret)}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-emerald-400 bg-slate-900/95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition active:scale-95 hover:bg-slate-800 animate-bounce"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-400 text-base">
                  {nearbySecret.emoji}
                </span>
                <div className="text-left min-w-0">
                  <p className="truncate leading-tight">
                    Periksa {nearbySecret.name}
                  </p>
                  <p className="truncate text-[11px] font-bold text-emerald-300">
                    Easter Egg Rahasia • +{nearbySecret.xp} XP
                  </p>
                </div>
              </button>
            </div>
          ) : selectedRemotePlayer ? (
            <div className="fixed bottom-[126px] sm:bottom-24 left-1/2 z-30 -translate-x-1/2 w-[92vw] sm:w-max max-w-md">
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-pink-400/80 bg-slate-950/95 px-3 py-2 text-white shadow-2xl backdrop-blur-md">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-extrabold text-pink-300">
                    🤝 {selectedRemotePlayer.name} •{" "}
                    {selectedRemotePlayer.school_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedRemotePlayer(null)}
                    className="text-slate-400 hover:text-white"
                    aria-label="Tutup interaksi"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5 w-full">
                  <button
                    type="button"
                    onClick={() => handlePlayerInteraction("highfive")}
                    className="rounded-xl border border-amber-400/60 bg-amber-500/20 px-1.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-amber-200 transition active:scale-90 hover:bg-amber-500/30"
                  >
                    🙌 Tos!
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayerInteraction("confetti")}
                    className="rounded-xl border border-pink-400/60 bg-pink-500/20 px-1.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-pink-200 transition active:scale-90 hover:bg-pink-500/30"
                  >
                    🎉 Konfeti
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayerInteraction("rps")}
                    className="rounded-xl border border-violet-400/60 bg-violet-500/20 px-1.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-violet-200 transition active:scale-90 hover:bg-violet-500/30"
                  >
                    ✊ Suit!
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayerInteraction("greet")}
                    className="rounded-xl border border-sky-400/60 bg-sky-500/20 px-1.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-sky-200 transition active:scale-90 hover:bg-sky-500/30"
                  >
                    👋 Sapa
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* ================= BOTTOM-LEFT: VIRTUAL JOYSTICK (CLEAN THUMB ZONE) ================= */}
      <div className="fixed bottom-4 left-3.5 sm:bottom-5 sm:left-5 z-30 pb-[env(safe-area-inset-bottom)]">
        <div
          onPointerDown={handleJoystickStart}
          onPointerMove={handleJoystickMove}
          onPointerUp={handleJoystickEnd}
          onPointerCancel={handleJoystickEnd}
          className="relative flex h-24 w-24 sm:h-28 sm:w-28 touch-none items-center justify-center rounded-full border-2 border-cyan-400/45 bg-[#070d1f]/75 shadow-[0_0_24px_rgba(34,211,238,0.22)] backdrop-blur-md"
          aria-label="Joystick navigasi"
        >
          <span className="pointer-events-none absolute top-1.5 text-[9px] font-bold text-cyan-300/60">
            ▲
          </span>
          <span className="pointer-events-none absolute bottom-1.5 text-[9px] font-bold text-cyan-300/60">
            ▼
          </span>
          <span className="pointer-events-none absolute left-2 text-[9px] font-bold text-cyan-300/60">
            ◀
          </span>
          <span className="pointer-events-none absolute right-2 text-[9px] font-bold text-cyan-300/60">
            ▶
          </span>

          <div
            className="pointer-events-none h-10 w-10 sm:h-12 sm:w-12 rounded-full border-2 border-cyan-200 bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[0_0_16px_rgba(34,211,238,0.65)]"
            style={{
              transform: `translate(${joystickKnob.x}px, ${joystickKnob.y}px)`,
            }}
          />
        </div>
      </div>

      {/* ================= BOTTOM-RIGHT: THUMB-FRIENDLY DASH, EMOTES & CHAT ================= */}
      <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)]">
        {/* Top Action Row on Mobile: DASH + CHAT TOGGLE (never collides with left joystick!) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={triggerDash}
            className="neon-glow-cyan flex h-10 items-center gap-1 rounded-xl border-2 border-cyan-300 bg-gradient-to-r from-cyan-600/90 to-blue-600/90 px-3 text-xs font-black text-white backdrop-blur-md transition hover:brightness-110 active:scale-90"
            title="Lari Cepat / Dash (Shift)"
            aria-label="Dash"
          >
            <Zap className="h-4 w-4 fill-yellow-300 text-yellow-300" />
            <span>DASH</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowQuestGuide(false);
              setShowChatDrawer((v) => !v);
            }}
            className={`flex h-10 items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold shadow-lg backdrop-blur-md transition active:scale-90 ${
              showChatDrawer
                ? "neon-glow-violet border-violet-300 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                : "neon-panel border-cyan-400/40 text-cyan-100 hover:border-cyan-300"
            }`}
            title="Buka Live Chat"
            aria-label="Buka Live Chat"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="sm:hidden">Chat</span>
          </button>
        </div>

        {/* Quick 1-Tap Emotes Row (compact 3 on mobile, 4 on desktop) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              handleEmote("wave", "👋 Hai semuanya!", ["#38BDF8", "#FFFFFF"])
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-900/90 text-sky-400 shadow-md active:scale-90 hover:bg-slate-800"
            title="Melambai"
          >
            <Hand className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              handleEmote("jump", "🚀 Gas RPL!", ["#A78BFA", "#FACC15"])
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-900/90 text-violet-400 shadow-md active:scale-90 hover:bg-slate-800"
            title="Lompat"
          >
            <Rocket className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              handleEmote("hello", "🔥 Keren banget!", ["#FB923C", "#FACC15"])
            }
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-900/90 text-orange-400 shadow-md active:scale-90 hover:bg-slate-800"
            title="Keren!"
          >
            <Flame className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              handleEmote("jump", "🎉 Halo RPL!", [
                "#34D399",
                "#F472B6",
                "#FACC15",
              ])
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-900/90 text-emerald-400 shadow-md active:scale-90 hover:bg-slate-800"
            title="Halo RPL!"
          >
            <PartyPopper className="h-4 w-4" />
          </button>
        </div>

        {/* Inline Free Chat Input (Desktop sm+ only; mobile uses clean Chat Drawer!) */}
        <form
          onSubmit={handleSendChat}
          className="hidden sm:flex w-64 items-center gap-1 rounded-2xl border-2 border-slate-700 bg-slate-900/95 p-1 shadow-xl backdrop-blur-md"
        >
          <input
            type="text"
            maxLength={60}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ketik chat..."
            className="h-9 min-w-0 flex-1 bg-transparent px-2 text-base text-white placeholder:text-slate-400 outline-none"
          />
          <button
            type="submit"
            disabled={!chatInput.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400"
            aria-label="Kirim chat"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* ================= CLEAN FLOATING CHAT DRAWER (MOBILE & DESKTOP) ================= */}
      {showChatDrawer && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-end justify-center sm:justify-end bg-slate-950/45 sm:bg-transparent p-3 pb-28 sm:p-5 sm:pb-44"
          onClick={() => setShowChatDrawer(false)}
        >
          <div
            className="w-full max-w-sm sm:w-80 rounded-2xl border-2 border-slate-700 bg-slate-950/95 p-3 text-white shadow-2xl backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wide text-sky-300">
                💬 Server Chat Live
              </span>
              <button
                type="button"
                onClick={() => setShowChatDrawer(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {chatMessages.length === 0 ? (
                <p className="text-slate-400">
                  Belum ada pesan. Sapa temanmu di server RPL!
                </p>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id} className="leading-snug break-words">
                    <span className="font-extrabold text-sky-300">
                      {m.senderName}:{" "}
                    </span>
                    <span className="text-slate-100">{m.text}</span>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input inside Drawer (especially comfortable on mobile!) */}
            <form
              onSubmit={handleSendChat}
              className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 p-1"
            >
              <input
                type="text"
                maxLength={60}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ketik pesan ke server..."
                className="h-9 min-w-0 flex-1 bg-transparent px-2 text-base text-white placeholder:text-slate-400 outline-none"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400"
                aria-label="Kirim chat"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= QUEST GUIDE & PORTALS MODAL (SCROLLABLE, ZERO OVERLAP) ================= */}
      {showQuestGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setShowQuestGuide(false)}
        >
          <div
            className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl sm:rounded-3xl border-2 border-slate-700 bg-slate-950 p-4 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-sm font-extrabold uppercase tracking-wide text-sky-300">
                🧭 Peta Quest &amp; Portal IT
              </span>
              <button
                type="button"
                onClick={() => setShowQuestGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-2.5 text-xs text-slate-400">
              Ketuk markas divisi atau portal untuk langsung berjalan/warp ke
              sana!
            </p>
            <div className="space-y-1.5">
              {BUILDINGS.map((b) => {
                const done = visitor.visited_zones.includes(b.divisionId);
                return (
                  <button
                    key={b.divisionId}
                    type="button"
                    onClick={() => handleGuideToBuilding(b)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-left transition hover:border-slate-600 hover:bg-slate-800 active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{ backgroundColor: b.division.accentHex }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {b.division.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {b.directionHint}
                        </p>
                      </div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <span className="shrink-0 rounded-lg bg-sky-500/20 px-2 py-1 text-[10px] font-bold text-sky-300">
                        Jalan →
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-slate-800 pt-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-cyan-300">
                ⚡ Mini-Game &amp; Portal Dunia IT
              </p>
              <button
                type="button"
                onClick={() => {
                  if (currentMapRef.current !== "overworld") {
                    teleportToMap(
                      "overworld",
                      TYPING_ARENA.x,
                      TYPING_ARENA.y + 56,
                      "⌨️ Menuju Arena Fast Typing!"
                    );
                  } else {
                    tapTargetRef.current = {
                      x: TYPING_ARENA.x,
                      y: TYPING_ARENA.y + 50,
                    };
                  }
                  setShowQuestGuide(false);
                }}
                className="mt-2 flex w-full items-center justify-between rounded-xl border border-cyan-500/50 bg-cyan-950/40 px-3 py-2.5 text-left text-xs font-extrabold text-cyan-200 transition hover:bg-cyan-900/50 active:scale-95"
              >
                <span>⌨️ Stage Fast Typing RPL (Leaderboard)</span>
                <span className="rounded-lg bg-cyan-400/20 px-2 py-0.5 text-[10px]">
                  Jalan →
                </span>
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {OVERWORLD_PORTALS.map((portal) => (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      if (currentMapRef.current !== "overworld") {
                        teleportToMap(
                          portal.targetMap,
                          portal.targetX,
                          portal.targetY,
                          `${portal.emoji} Warp ke ${portal.label}!`
                        );
                      } else {
                        tapTargetRef.current = { x: portal.x, y: portal.y + 42 };
                      }
                      setShowQuestGuide(false);
                    }}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-left text-xs font-bold text-white transition hover:border-cyan-400 hover:bg-slate-800 active:scale-95"
                  >
                    <span className="block truncate">
                      {portal.emoji} {portal.label.replace("Portal ", "")}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3">
              <p className="text-xs font-extrabold text-emerald-300">
                ✨ Progres Eksplorasi: {discoveredCount}/{WORLD_SECRETS.length}{" "}
                Rahasia • {completedStagesCount} Stage
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-300">
                Masuk ke dalam 5 gedung divisi &amp; 2 portal IT untuk pelajari
                Stage 1–3, atau cari 4 Easter Egg tersembunyi di pinggiran peta!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIP EXPLORER UNLOCKED CELEBRATION ================= */}
      {showVipCelebration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setShowVipCelebration(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-950 to-slate-950 p-6 text-center text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-400 text-slate-950 shadow-lg">
              <Award className="h-10 w-10" />
            </div>
            <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wider text-amber-300">
              ★ ACHIEVEMENT UNLOCKED ★
            </span>
            <h3 className="mt-2 text-2xl font-extrabold text-amber-300">
              VIP EXPLORER!
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              Keren banget, <strong>{visitor.name}</strong>! Avatarmu sekarang
              punya <strong>Aura &amp; Mahkota Emas</strong> dan kamu berhak{" "}
              <strong>klaim stiker edisi khusus</strong> di meja panitia!
            </p>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowVipCelebration(false);
                  setShowPassModal(true);
                }}
                className="h-12 w-full rounded-xl border-2 border-amber-300 bg-amber-400 text-sm font-black text-slate-950 shadow-lg hover:bg-amber-300"
              >
                Buka Kartu VIP &amp; Klaim Stiker!
              </button>
              <button
                type="button"
                onClick={() => setShowVipCelebration(false)}
                className="h-10 w-full rounded-xl bg-white/10 text-xs font-bold text-slate-200 hover:bg-white/15"
              >
                Lanjut Main di Dunia RPL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= VISITOR PASS MODAL ================= */}
      {showPassModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setShowPassModal(false)}
        >
          <div
            className="w-full max-w-md space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <VisitorPassCard visitor={visitor} />
            <button
              type="button"
              onClick={() => setShowPassModal(false)}
              className="h-12 w-full rounded-xl border-2 border-white/20 bg-slate-900 text-sm font-extrabold text-white hover:bg-slate-800"
            >
              Kembali ke Dunia RPL
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPassModal(false);
                onLogout();
              }}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/60 text-xs font-bold text-rose-200 hover:bg-rose-950"
            >
              <LogOut className="h-3.5 w-3.5" />
              Ganti Akun / Keluar
            </button>
          </div>
        </div>
      )}

      {/* ================= STAGE EXPLANATION MODAL (BUILDING INTERIORS & IT WORLDS) ================= */}
      {selectedStage && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setSelectedStage(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border-2 bg-slate-950 p-5 text-white shadow-2xl"
            style={{ borderColor: selectedStage.accentHex }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-lg"
                  style={{ backgroundColor: `${selectedStage.accentHex}33` }}
                >
                  {selectedStage.emoji}
                </div>
                <div>
                  <span
                    className="inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${selectedStage.accentHex}26`,
                      color: selectedStage.accentHex,
                    }}
                  >
                    ★ STAGE {selectedStage.stageNumber} • +{selectedStage.xp} XP
                  </span>
                  <h3 className="mt-0.5 text-lg font-extrabold leading-tight">
                    {selectedStage.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStage(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {selectedStage.summary}
            </p>

            <ul className="mt-3 space-y-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 p-3 text-xs leading-relaxed text-slate-200">
              {selectedStage.details.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: selectedStage.accentHex }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/35 p-2.5 text-xs text-amber-200">
              💡 <strong>Pro Tip RPL:</strong> {selectedStage.proTip}
            </div>

            <button
              type="button"
              onClick={() => setSelectedStage(null)}
              className="mt-4 h-11 w-full rounded-xl font-extrabold text-xs text-slate-950 shadow-lg transition active:scale-95"
              style={{ backgroundColor: selectedStage.accentHex }}
            >
              Paham! Lanjut ke Stage Berikutnya →
            </button>
          </div>
        </div>
      )}

      {/* ================= EASTER EGG SECRET MODAL ================= */}
      {selectedSecret && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedSecret(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border-2 bg-slate-950 p-5 text-white shadow-2xl"
            style={{ borderColor: selectedSecret.accentHex }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-lg"
                  style={{ backgroundColor: `${selectedSecret.accentHex}33` }}
                >
                  {selectedSecret.emoji}
                </div>
                <div>
                  <span
                    className="inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${selectedSecret.accentHex}26`,
                      color: selectedSecret.accentHex,
                    }}
                  >
                    ★ EASTER EGG DITEMUKAN (+{selectedSecret.xp} XP)
                  </span>
                  <h3 className="mt-0.5 text-lg font-extrabold leading-tight">
                    {selectedSecret.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSecret(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {selectedSecret.story}
            </p>

            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-xs leading-relaxed text-slate-300">
              💡 {selectedSecret.funFact}
            </div>

            <div className="mt-4 space-y-2">
              {selectedSecret.id === "secret_ufo_pad" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSecret(null);
                    triggerUfoAbductionNow();
                  }}
                  className="h-11 w-full rounded-xl border-2 border-emerald-400 bg-emerald-600 text-xs font-black text-white shadow-lg transition hover:bg-emerald-500 active:scale-95"
                >
                  🛸 Coba Diculik UFO Sekarang!
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedSecret(null)}
                className="h-11 w-full rounded-xl bg-white/10 text-xs font-extrabold text-white hover:bg-white/15"
              >
                Lanjut Jelajah Dunia RPL ({discoveredCount}/{WORLD_SECRETS.length}{" "}
                Rahasia)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= FAST TYPING RPL ARENA MODAL ================= */}
      <FastTypingModal
        open={showTypingModal}
        visitor={visitor}
        onClose={() => {
          markActivity();
          setShowTypingModal(false);
        }}
        onComplete={({ wpm, score }) => {
          markActivity();
          const bonusXp = Math.max(25, Math.min(120, Math.round(score / 5)));
          setXp((prev) => prev + bonusXp);
          spawnBurst(
            localPlayerRef.current.x,
            localPlayerRef.current.y - 14,
            ["#22D3EE", "#FACC15", "#4ADE80", "#FFFFFF"],
            26,
            `+${bonusXp} XP TYPING!`
          );
          const brag = `⌨️ Fast Typing: ${wpm} WPM (${score} Poin)!`;
          localPlayerRef.current.bubbleText = brag;
          localPlayerRef.current.bubbleUntil = performance.now() + 4500;
          broadcastChat(brag);
        }}
      />

      {/* ================= MENTOR / DIVISION INFO + MINI-QUIZ MODAL ================= */}
      <DivisionDetailModal
        division={selectedBuilding?.division ?? null}
        mentorName={selectedBuilding?.npcName}
        mentorGreeting={selectedBuilding?.npcGreeting}
        quiz={selectedBuilding?.quiz}
        quizAlreadySolved={
          selectedBuilding
            ? solvedQuizzes.includes(selectedBuilding.divisionId)
            : false
        }
        onQuizSolved={handleQuizSolved}
        onClose={() => setSelectedBuilding(null)}
      />
    </div>
  );
}
