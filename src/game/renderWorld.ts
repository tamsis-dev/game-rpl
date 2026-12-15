import { AvatarId, DivisionId } from "@/types/visitor";
import { VIP_THRESHOLD } from "@/data/divisions";
import {
  BUILDINGS,
  BuildingZone,
  CYBER_POND,
  FOUNTAIN,
  SecretId,
  TYPING_ARENA,
  WORLD_BENCHES,
  WORLD_FLOWERS,
  WORLD_HEIGHT,
  WORLD_LAMPS,
  WORLD_ORBS,
  WORLD_SECRETS,
  WORLD_TREES,
  WORLD_WIDTH,
  WorldSecret,
} from "./worldData";
import {
  getMapDimensions,
  OVERWORLD_PORTALS,
  StageStation,
  SUB_WORLDS,
  SubWorldConfig,
  WorldMapId,
  WorldPortal,
} from "./mapsData";

export type FacingDir = "down" | "up" | "left" | "right";
export type UfoStage = "none" | "approaching" | "beaming" | "carrying" | "dropped";

export interface WorldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  text?: string;
}

export interface WorldPlayer {
  id: string;
  visitor_number: number;
  name: string;
  school_name: string;
  avatar_id: AvatarId | string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: FacingDir;
  isMoving: boolean;
  visitedCount: number;
  bubbleText?: string;
  bubbleUntil?: number;
  jumpUntil?: number;
  isLocal?: boolean;
  mapId?: WorldMapId;
  ufoStage?: UfoStage;
  ufoStartedAt?: number;
}

interface AvatarPalette {
  body: string;
  accent: string;
  skin: string;
  hair: string;
  hat?:
    | "glasses"
    | "headset"
    | "beret"
    | "hood"
    | "cap"
    | "beanie"
    | "robot"
    | "cat";
}

const AVATAR_PALETTES: Record<string, AvatarPalette> = {
  char_1: { body: "#2563EB", accent: "#60A5FA", skin: "#FDE68A", hair: "#1E293B", hat: "glasses" },
  char_2: { body: "#7C3AED", accent: "#C4B5FD", skin: "#FED7AA", hair: "#4C1D95", hat: "headset" },
  char_3: { body: "#F43F5E", accent: "#FECDD3", skin: "#FFE4C4", hair: "#881337", hat: "beret" },
  char_4: { body: "#059669", accent: "#34D399", skin: "#FDE68A", hair: "#064E3B", hat: "hood" },
  char_5: { body: "#D97706", accent: "#FEF3C7", skin: "#FCD34D", hair: "#B45309", hat: "cap" },
  char_6: { body: "#0891B2", accent: "#67E8F9", skin: "#FED7AA", hair: "#06B6D4", hat: "beanie" },
  char_7: { body: "#64748B", accent: "#38BDF8", skin: "#CBD5E1", hair: "#334155", hat: "robot" },
  char_8: { body: "#FB923C", accent: "#14B8A6", skin: "#FDBA74", hair: "#EA580C", hat: "cat" },
};

// Precomputed fireflies / ambient tech sparks across the expanded world
const FIREFLIES = Array.from({ length: 42 }, (_, i) => ({
  baseX: ((i * 397) % (WORLD_WIDTH - 160)) + 80,
  baseY: ((i * 263) % (WORLD_HEIGHT - 160)) + 80,
  phase: i * 1.1,
  color: i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#FDE047" : "#6EE7B7",
}));

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTerrain(ctx: CanvasRenderingContext2D, time: number) {
  // Lush twilight-cozy RPG meadow base
  ctx.fillStyle = "#1B3B2E";
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Subtle pixel-tiled grass checkerboard + tiny grass blades
  const tile = 64;
  for (let gx = 0; gx < WORLD_WIDTH; gx += tile) {
    for (let gy = 0; gy < WORLD_HEIGHT; gy += tile) {
      if (((gx / tile) + (gy / tile)) % 2 === 0) {
        ctx.fillStyle = "#204637";
        ctx.fillRect(gx, gy, tile, tile);
      }
      // Occasional subtle grass tuft
      if ((gx * 7 + gy * 13) % 5 === 0) {
        ctx.fillStyle = "rgba(74, 222, 128, 0.14)";
        ctx.fillRect(gx + 14, gy + 20, 4, 8);
        ctx.fillRect(gx + 20, gy + 24, 4, 6);
      }
    }
  }

  // Outer stone campus perimeter wall
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 28;
  ctx.strokeRect(14, 14, WORLD_WIDTH - 28, WORLD_HEIGHT - 28);
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, WORLD_WIDTH - 52, WORLD_HEIGHT - 52);

  // Cobblestone Pathways connecting Central Plaza to all 5 Divisions
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawRoad = (x1: number, y1: number, x2: number, y2: number) => {
    // Grass edge shadow
    ctx.strokeStyle = "rgba(15, 23, 42, 0.4)";
    ctx.lineWidth = 86;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 4);
    ctx.lineTo(x2, y2 + 4);
    ctx.stroke();

    // Stone curb
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 78;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Inner cobblestone pavement
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 66;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Glowing cyan neon circuit runner down center of campus avenues
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 6;
    ctx.setLineDash([20, 22]);
    ctx.lineDashOffset = -(time * 0.025);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawRoad(1800, 1180, 1800, 440); // North -> UI/UX
  drawRoad(1800, 1180, 600, 1180); // West trunk (passes Portal Cyberspace)
  drawRoad(600, 1180, 600, 540); // NW -> Web & App
  drawRoad(600, 1180, 660, 1900); // SW -> Game Dev
  drawRoad(1800, 1180, 3000, 1180); // East trunk (passes Portal AI)
  drawRoad(3000, 1180, 3000, 540); // NE -> Cloud & DB
  drawRoad(3000, 1180, 2940, 1900); // SE -> QA & Sec
  drawRoad(1800, 1340, 1800, 2020); // South -> Cyber Pond Pier

  // Subtle secret dirt trails to outer exploration zones
  const drawTrail = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.strokeStyle = "rgba(180, 130, 80, 0.32)";
    ctx.lineWidth = 34;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  drawTrail(600, 1180, 210, 1180); // West -> Secret Cat
  drawTrail(3000, 1180, 3390, 1180); // East -> Secret Terminal
  drawTrail(2940, 1900, 3330, 2160); // Far SE -> UFO Landing Pad

  // Central Spawn Plaza ("Alun-Alun RPL")
  ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
  drawRoundedRect(ctx, 1564, 1020, 472, 346, 46);
  ctx.fill();

  ctx.fillStyle = "#334155";
  drawRoundedRect(ctx, 1568, 1014, 464, 340, 42);
  ctx.fill();

  ctx.fillStyle = "#64748B";
  drawRoundedRect(ctx, 1580, 1026, 440, 316, 34);
  ctx.fill();

  // Inner geometric plaza tile pattern with pulsing neon cyan trim
  ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + 0.18 * Math.sin(time * 0.004)})`;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 1600, 1046, 400, 276, 24);
  ctx.stroke();

  // Glowing cyan tech circuit accents on plaza corners
  ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
  for (const [cx, cy] of [
    [1618, 1064],
    [1982, 1064],
    [1618, 1304],
    [1982, 1304],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Plaza engraved banner
  ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
  drawRoundedRect(ctx, 1690, 1288, 220, 24, 8);
  ctx.fill();
  ctx.fillStyle = "#E0F2FE";
  ctx.font = "800 13px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✦ ALUN-ALUN SPAWN RPL ✦", 1800, 1304);

  // ================= SOUTH CYBER POND ("DANAU KODE") =================
  const { x: pxPond, y: pyPond, rx: prx, ry: pry } = CYBER_POND;
  ctx.fillStyle = "#1E3A5F";
  ctx.beginPath();
  ctx.ellipse(pxPond, pyPond, prx + 12, pry + 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const pondGrad = ctx.createRadialGradient(
    pxPond,
    pyPond - 15,
    18,
    pxPond,
    pyPond,
    prx
  );
  pondGrad.addColorStop(0, "#38BDF8");
  pondGrad.addColorStop(0.65, "#0284C7");
  pondGrad.addColorStop(1, "#0369A1");
  ctx.fillStyle = pondGrad;
  ctx.beginPath();
  ctx.ellipse(pxPond, pyPond, prx, pry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7DD3FC";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Pond water shimmer waves
  ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const waveX = pxPond - 110 + i * 75 + Math.sin(time * 0.002 + i) * 8;
    const waveY = pyPond + (i % 2 === 0 ? -24 : 32);
    ctx.beginPath();
    ctx.moveTo(waveX - 18, waveY);
    ctx.quadraticCurveTo(waveX, waveY - 5, waveX + 18, waveY);
    ctx.stroke();
  }

  // Lily pads
  for (const [lx, ly] of [
    [pxPond - 125, pyPond - 15],
    [pxPond + 130, pyPond + 18],
    [pxPond - 80, pyPond + 48],
    [pxPond + 95, pyPond - 38],
  ]) {
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.arc(lx, ly, 13, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(lx, ly);
    ctx.closePath();
    ctx.fill();
  }

  // Wooden Pier into Cyber Pond
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  drawRoundedRect(ctx, pxPond - 32, pyPond - pry - 18, 64, 92, 6);
  ctx.fill();
  ctx.fillStyle = "#92400E";
  drawRoundedRect(ctx, pxPond - 30, pyPond - pry - 22, 60, 88, 6);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Pier planks
  ctx.strokeStyle = "#78350F";
  ctx.lineWidth = 2;
  for (let pyPlank = pyPond - pry - 10; pyPlank < pyPond - pry + 60; pyPlank += 14) {
    ctx.beginPath();
    ctx.moveTo(pxPond - 28, pyPlank);
    ctx.lineTo(pxPond + 28, pyPlank);
    ctx.stroke();
  }
  // Pond label
  ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
  drawRoundedRect(ctx, pxPond - 66, pyPond + 62, 132, 22, 7);
  ctx.fill();
  ctx.fillStyle = "#BAE6FD";
  ctx.font = "800 11px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✦ DANAU KODE ✦", pxPond, pyPond + 77);

  // Wooden park benches
  for (const bench of WORLD_BENCHES) {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    drawRoundedRect(ctx, bench.x - 22, bench.y + 4, 44, 14, 4);
    ctx.fill();
    ctx.fillStyle = "#92400E";
    drawRoundedRect(ctx, bench.x - 22, bench.y - 6, 44, 14, 4);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.fillRect(bench.x - 18, bench.y - 3, 36, 4);
  }

  // Wildflowers
  for (const fl of WORLD_FLOWERS) {
    const sway = Math.sin(time * 0.003 + fl.x) * 1.2;
    ctx.fillStyle = "#16A34A";
    ctx.fillRect(fl.x - 1, fl.y, 2, 7);
    ctx.fillStyle = fl.color;
    ctx.beginPath();
    ctx.arc(fl.x + sway, fl.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF9C3";
    ctx.beginPath();
    ctx.arc(fl.x + sway, fl.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Animated Fountain
  const { x: fx, y: fy, radius: fr } = FOUNTAIN;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(fx, fy + 10, fr + 8, fr * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Water basin
  const waterGrad = ctx.createRadialGradient(fx, fy, 6, fx, fy, fr - 8);
  waterGrad.addColorStop(0, "#38BDF8");
  waterGrad.addColorStop(1, "#0284C7");
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.arc(fx, fy, fr - 9, 0, Math.PI * 2);
  ctx.fill();

  // Dual animated water ripples
  for (let r = 0; r < 2; r++) {
    const pulse = (time * 0.0014 + r * 0.5) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - pulse) * 0.9})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(fx, fy, 9 + pulse * (fr - 20), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center holographic crystal pedestal
  ctx.fillStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.arc(fx, fy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.stroke();

  const crystalY = fy - 4 + Math.sin(time * 0.005) * 3;
  ctx.fillStyle = "#38BDF8";
  ctx.beginPath();
  ctx.moveTo(fx, crystalY - 11);
  ctx.lineTo(fx + 7, crystalY);
  ctx.lineTo(fx, crystalY + 7);
  ctx.lineTo(fx - 7, crystalY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#E0F2FE";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

function drawBuildingDecoration(
  ctx: CanvasRenderingContext2D,
  b: BuildingZone,
  time: number
) {
  const cx = b.x + b.w / 2;
  const topY = b.y - 12;

  ctx.save();
  switch (b.divisionId) {
    case "web-app": {
      // Floating glowing </> code emblem above roof
      const floatY = topY - 8 + Math.sin(time * 0.004) * 4;
      ctx.fillStyle = "#0F172A";
      drawRoundedRect(ctx, cx - 28, floatY - 14, 56, 26, 8);
      ctx.fill();
      ctx.strokeStyle = "#60A5FA";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#93C5FD";
      ctx.font = "800 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("</>", cx, floatY + 4);
      break;
    }
    case "ui-ux": {
      // Floating color swatches above roof
      const colors = ["#F43F5E", "#FACC15", "#38BDF8", "#A78BFA"];
      colors.forEach((col, i) => {
        const sy = topY - 4 + Math.sin(time * 0.005 + i) * 3;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx - 27 + i * 18, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      break;
    }
    case "cloud-db": {
      // Blinking green server rack LEDs on building wall
      const blink = Math.floor(time / 350) % 2 === 0;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = (i % 2 === 0) === blink ? "#34D399" : "#065F46";
        ctx.fillRect(b.x + 36 + i * 12, b.y + 132, 6, 6);
        ctx.fillRect(b.x + b.w - 68 + i * 12, b.y + 132, 6, 6);
      }
      break;
    }
    case "game-dev": {
      // Floating retro pixel star / spark above roof
      const rot = time * 0.0025;
      ctx.translate(cx, topY - 6);
      ctx.rotate(rot);
      ctx.fillStyle = "#C4B5FD";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeRect(-9, -9, 18, 18);
      break;
    }
    case "qa-sec": {
      // Rotating radar sweep on roof
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(cx, topY - 4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const angle = time * 0.0035;
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, topY - 4);
      ctx.lineTo(cx + Math.cos(angle) * 12, topY - 4 + Math.sin(angle) * 12);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: BuildingZone,
  time: number,
  isVisited: boolean,
  isNearby: boolean
) {
  const accent = b.division.accentHex;

  ctx.save();
  // Ground district courtyard pad
  ctx.fillStyle = b.division.bgRgba;
  drawRoundedRect(ctx, b.x - 26, b.y - 22, b.w + 52, b.h + 114, 28);
  ctx.fill();
  ctx.strokeStyle = isNearby ? "#FACC15" : accent;
  ctx.lineWidth = isNearby ? 4 : 2.2;
  ctx.stroke();

  // Building drop shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  drawRoundedRect(ctx, b.x + 10, b.y + 20, b.w, b.h, 16);
  ctx.fill();

  // Main wall body with subtle brickwork trim
  ctx.fillStyle = "#1E293B";
  drawRoundedRect(ctx, b.x, b.y + 34, b.w, b.h - 34, 14);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Wall base foundation trim
  ctx.fillStyle = "#334155";
  ctx.fillRect(b.x + 4, b.y + b.h - 14, b.w - 8, 10);

  // Sloped/layered Neon RPG Roof
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = isNearby ? 22 : 12;
  ctx.fillStyle = accent;
  drawRoundedRect(ctx, b.x - 8, b.y, b.w + 16, 68, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Roof top highlight + eaves stripe
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  drawRoundedRect(ctx, b.x + 6, b.y + 7, b.w - 12, 14, 7);
  ctx.fill();

  // Warm glowing windows
  const winY = b.y + 82;
  for (const wx of [b.x + 26, b.x + b.w - 78]) {
    ctx.fillStyle = "#0F172A";
    drawRoundedRect(ctx, wx, winY, 52, 40, 8);
    ctx.fill();
    ctx.fillStyle = b.division.badgeTextHex;
    drawRoundedRect(ctx, wx + 4, winY + 4, 44, 32, 5);
    ctx.fill();
    // Window glass sheen
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(wx + 8, winY + 8, 10, 24);
    // Window mullions
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 26, winY + 4);
    ctx.lineTo(wx + 26, winY + 36);
    ctx.moveTo(wx + 4, winY + 20);
    ctx.lineTo(wx + 48, winY + 20);
    ctx.stroke();
  }

  // Entrance Door + Awning
  const doorX = b.x + b.w / 2 - 28;
  const doorY = b.y + b.h - 66;
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, doorX, doorY, 56, 66, 10);
  ctx.fill();
  ctx.fillStyle = "#334155";
  drawRoundedRect(ctx, doorX + 5, doorY + 5, 46, 58, 7);
  ctx.fill();
  // Door light glow
  ctx.fillStyle = b.division.bgRgba;
  drawRoundedRect(ctx, doorX + 9, doorY + 10, 38, 22, 4);
  ctx.fill();

  // Glowing Welcome Portal Mat
  const glow = 0.45 + 0.25 * Math.sin(time * 0.0045);
  ctx.fillStyle = isNearby
    ? `rgba(250, 204, 21, ${glow + 0.22})`
    : b.division.bgRgba;
  ctx.strokeStyle = isNearby ? "#FACC15" : accent;
  ctx.lineWidth = isNearby ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.ellipse(b.portalX, b.portalY + 36, 48, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signboard on roof
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, b.x + 16, b.y + 24, b.w - 32, 32, 9);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 13.5px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(b.division.name.toUpperCase(), b.x + b.w / 2, b.y + 45);

  // Division-specific animated rooftop/wall decor
  drawBuildingDecoration(ctx, b, time);

  // NPC Mentor standing at entrance
  drawNpcMentor(ctx, b, time, isVisited);

  ctx.restore();
}

function drawNpcMentor(
  ctx: CanvasRenderingContext2D,
  b: BuildingZone,
  time: number,
  isVisited: boolean
) {
  const bob = Math.sin(time * 0.0045 + b.x) * 2;
  const x = b.npcX;
  const y = b.npcY + bob;

  ctx.fillStyle = "rgba(0,0,0,0.36)";
  ctx.beginPath();
  ctx.ellipse(b.npcX, b.npcY + 18, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = b.division.accentHex;
  drawRoundedRect(ctx, x - 13, y - 4, 26, 20, 7);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Lanyard / ID badge detail
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x - 3, y + 1, 6, 8);

  // Head
  ctx.fillStyle = "#FDE68A";
  drawRoundedRect(ctx, x - 11, y - 22, 22, 20, 7);
  ctx.fill();
  ctx.stroke();

  // Hair
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, x - 12, y - 24, 24, 9, 4);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(x - 4, y - 11, 2, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 11, 2, 0, Math.PI * 2);
  ctx.fill();

  // Floating Quest Badge (! or ✓)
  const floatY = y - 45 + Math.sin(time * 0.006) * 4;
  ctx.fillStyle = isVisited ? "#10B981" : "#FACC15";
  ctx.beginPath();
  ctx.arc(x, floatY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#0F172A";
  ctx.font = "900 14px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(isVisited ? "✓" : "!", x, floatY + 5);

  // NPC Name tag
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  drawRoundedRect(ctx, x - 50, b.npcY + 24, 100, 19, 6);
  ctx.fill();
  ctx.strokeStyle = b.division.accentHex;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = b.division.badgeTextHex;
  ctx.font = "700 11px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(b.npcName, x, b.npcY + 37);
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  variant: 0 | 1 | 2
) {
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.beginPath();
  ctx.ellipse(x, y + 18, radius * 0.92, radius * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#78350F";
  drawRoundedRect(ctx, x - 7, y + 2, 14, 18, 4);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.stroke();

  const colors = [
    ["#15803D", "#22C55E", "#86EFAC"],
    ["#047857", "#10B981", "#6EE7B7"],
    ["#166534", "#4ADE80", "#BBF7D0"],
  ][variant];

  ctx.fillStyle = colors[0];
  ctx.beginPath();
  ctx.arc(x, y - 4, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = colors[1];
  ctx.beginPath();
  ctx.arc(x - radius * 0.22, y - radius * 0.24 - 4, radius * 0.58, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = colors[2];
  ctx.beginPath();
  ctx.arc(x - radius * 0.34, y - radius * 0.36 - 4, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
) {
  const glowR = 48 + Math.sin(time * 0.003 + x) * 4;
  const grad = ctx.createRadialGradient(x, y - 18, 4, x, y - 18, glowR);
  grad.addColorStop(0, "rgba(253, 224, 71, 0.36)");
  grad.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y - 18, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.fillRect(x - 3, y - 22, 6, 26);
  ctx.fillStyle = "#FEF08A";
  ctx.beginPath();
  ctx.arc(x, y - 24, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: WorldPlayer,
  time: number,
  isSelected = false
) {
  const palette = AVATAR_PALETTES[player.avatar_id] ?? AVATAR_PALETTES.char_1;
  const isVip = player.visitedCount >= VIP_THRESHOLD;
  const isJumping = Boolean(player.jumpUntil && player.jumpUntil > time);

  // UFO Abduction levitation calculation
  const ufoStage = player.ufoStage ?? "none";
  const ufoElapsed = player.ufoStartedAt
    ? Math.max(0, (time - player.ufoStartedAt) / 1000)
    : 0;
  let ufoLiftY = 0;
  let ufoWobbleX = 0;
  let hidePlayerInUfo = false;

  if (ufoStage === "beaming") {
    const progress = Math.min(1, ufoElapsed / 3.4);
    ufoLiftY = -progress * 105;
    ufoWobbleX = Math.sin(time * 0.025) * 6;
  } else if (ufoStage === "carrying") {
    hidePlayerInUfo = true;
  } else if (ufoStage === "dropped") {
    const progress = Math.min(1, ufoElapsed / 1.0);
    ufoLiftY = -(1 - progress) * 85;
  }

  const walkCycle = player.isMoving ? Math.sin(time * 0.018) : 0;
  const bobY = player.isMoving
    ? Math.abs(walkCycle) * -4.5
    : Math.sin(time * 0.004 + player.x) * 1.5;
  const jumpOffset = isJumping
    ? -Math.abs(Math.sin(((player.jumpUntil! - time) / 700) * Math.PI * 2)) * 20
    : 0;

  const px = player.x + ufoWobbleX;
  const py = player.y + bobY + jumpOffset + ufoLiftY;

  ctx.save();

  // Selected / interactive friend highlight ring
  if (isSelected && !player.isLocal) {
    const pulseR = 26 + Math.sin(time * 0.008) * 3;
    ctx.strokeStyle = "#F472B6";
    ctx.fillStyle = "rgba(244, 114, 182, 0.18)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, pulseR, pulseR * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (!hidePlayerInUfo) {
  // Footstep dust puff while running
  if (player.isMoving && Math.abs(walkCycle) > 0.75) {
    ctx.fillStyle = "rgba(226, 232, 240, 0.35)";
    ctx.beginPath();
    ctx.arc(player.x - walkCycle * 8, player.y + 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // VIP golden aura ring or local player focus ring
  if (isVip) {
    const auraR = 24 + Math.sin(time * 0.005) * 2.5;
    ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
    ctx.fillStyle = "rgba(250, 204, 21, 0.2)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, auraR, auraR * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (player.isLocal) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
    ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, 21, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Floor shadow
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 15, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated feet
  const footSwing = walkCycle * 4.5;
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.ellipse(px - 6, py + 13 + footSwing * 0.5, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(px + 6, py + 13 - footSwing * 0.5, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swinging arms
  ctx.fillStyle = palette.body;
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px - 14, py + 4 - footSwing * 0.4, 4, 0, Math.PI * 2);
  ctx.arc(px + 14, py + 4 + footSwing * 0.4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = palette.body;
  drawRoundedRect(ctx, px - 13, py - 4, 26, 18, 6);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Chest accent
  ctx.fillStyle = palette.accent;
  drawRoundedRect(ctx, px - 5, py + 1, 10, 8, 2);
  ctx.fill();

  // Head
  ctx.fillStyle = palette.skin;
  drawRoundedRect(ctx, px - 12, py - 24, 24, 21, 7);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Character-specific headgear / hair
  if (palette.hat === "cat") {
    ctx.fillStyle = palette.body;
    ctx.beginPath();
    ctx.moveTo(px - 11, py - 18);
    ctx.lineTo(px - 10, py - 29);
    ctx.lineTo(px - 3, py - 23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + 11, py - 18);
    ctx.lineTo(px + 10, py - 29);
    ctx.lineTo(px + 3, py - 23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (palette.hat === "robot") {
    ctx.fillStyle = "#0F172A";
    drawRoundedRect(ctx, px - 9, py - 20, 18, 12, 3);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.beginPath();
    ctx.moveTo(px, py - 24);
    ctx.lineTo(px, py - 30);
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(px, py - 31, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = palette.hair;
    drawRoundedRect(ctx, px - 13, py - 26, 26, 9, 4);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (palette.hat === "headset") {
      ctx.fillStyle = "#A78BFA";
      ctx.fillRect(px - 15, py - 18, 4, 8);
      ctx.fillRect(px + 11, py - 18, 4, 8);
    }
  }

  // Face / Eyes
  if (player.dir !== "up") {
    const eyeShiftX =
      player.dir === "left" ? -3 : player.dir === "right" ? 3 : 0;
    ctx.fillStyle = palette.hat === "robot" ? "#38BDF8" : "#0F172A";
    ctx.beginPath();
    ctx.arc(px - 4 + eyeShiftX, py - 13, 2, 0, Math.PI * 2);
    ctx.arc(px + 4 + eyeShiftX, py - 13, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // VIP Crown
  if (isVip) {
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 27);
    ctx.lineTo(px - 9, py - 35);
    ctx.lineTo(px - 3, py - 31);
    ctx.lineTo(px, py - 37);
    ctx.lineTo(px + 3, py - 31);
    ctx.lineTo(px + 9, py - 35);
    ctx.lineTo(px + 8, py - 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Nameplate (Name • School)
  const label = `${isVip ? "★ " : ""}${player.name} • ${player.school_name}`;
  ctx.font = "700 11px 'Plus Jakarta Sans', system-ui, sans-serif";
  const clippedLabel = label.length > 26 ? label.slice(0, 25) + "…" : label;
  const textW = Math.min(185, ctx.measureText(clippedLabel).width);
  const pillW = textW + 16;
  const pillY = py - (isVip ? 56 : 46);

  ctx.fillStyle = isVip
    ? "rgba(120, 53, 15, 0.94)"
    : player.isLocal
      ? "rgba(30, 58, 138, 0.94)"
      : "rgba(15, 23, 42, 0.9)";
  drawRoundedRect(ctx, px - pillW / 2, pillY, pillW, 19, 6);
  ctx.fill();
  ctx.strokeStyle = isVip
    ? "#FACC15"
    : player.isLocal
      ? "#38BDF8"
      : "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = isVip ? "#FEF08A" : "#FFFFFF";
  ctx.textAlign = "center";
  ctx.fillText(clippedLabel, px, pillY + 13);

  // Floating Speech / Emote Bubble
  if (player.bubbleText && player.bubbleUntil && player.bubbleUntil > time) {
    ctx.font = "700 12px 'Plus Jakarta Sans', system-ui, sans-serif";
    const msg =
      player.bubbleText.length > 42
        ? player.bubbleText.slice(0, 41) + "…"
        : player.bubbleText;
    const bw = Math.max(64, ctx.measureText(msg).width + 20);
    const bh = 27;
    const bx = px - bw / 2;
    const by = pillY - bh - 9;

    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px - 5, by + bh);
    ctx.lineTo(px + 5, by + bh);
    ctx.lineTo(px, by + bh + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.textAlign = "center";
    ctx.fillText(msg, px, by + 17.5);
  }
  } // end if (!hidePlayerInUfo)

  ctx.restore();
}

function drawUfoAbduction(
  ctx: CanvasRenderingContext2D,
  player: WorldPlayer,
  time: number
) {
  const stage = player.ufoStage;
  if (!stage || stage === "none") return;

  const elapsed = player.ufoStartedAt
    ? Math.max(0, (time - player.ufoStartedAt) / 1000)
    : 0;

  let ufoX = player.x;
  let ufoY = player.y - 140;
  let beamAlpha = 0;

  if (stage === "approaching") {
    const t = Math.min(1, elapsed / 1.6);
    const ease = 1 - Math.pow(1 - t, 3);
    ufoX = player.x - (1 - ease) * 160;
    ufoY = player.y - 260 + ease * 120;
    beamAlpha = 0.15 * ease;
  } else if (stage === "beaming") {
    ufoX = player.x + Math.sin(time * 0.006) * 5;
    ufoY = player.y - 140 + Math.sin(time * 0.008) * 4;
    beamAlpha = 0.42 + Math.sin(time * 0.015) * 0.1;
  } else if (stage === "carrying") {
    ufoX = player.x + Math.sin(time * 0.007) * 38;
    ufoY = player.y - 165 + Math.cos(time * 0.009) * 12;
    beamAlpha = 0.12;
  } else if (stage === "dropped") {
    const t = Math.min(1, elapsed / 1.4);
    ufoX = player.x + t * 200;
    ufoY = player.y - 145 - t * 140;
    beamAlpha = Math.max(0, 0.3 * (1 - t));
  }

  ctx.save();

  // Tractor beam cone
  if (beamAlpha > 0.02) {
    const beamGrad = ctx.createLinearGradient(ufoX, ufoY + 12, ufoX, player.y + 22);
    beamGrad.addColorStop(0, `rgba(74, 222, 128, ${beamAlpha + 0.18})`);
    beamGrad.addColorStop(0.7, `rgba(56, 189, 248, ${beamAlpha})`);
    beamGrad.addColorStop(1, "rgba(74, 222, 128, 0.05)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ufoX - 18, ufoY + 14);
    ctx.lineTo(ufoX + 18, ufoY + 14);
    ctx.lineTo(player.x + 48, player.y + 22);
    ctx.lineTo(player.x - 48, player.y + 22);
    ctx.closePath();
    ctx.fill();

    // Glowing ground ring
    ctx.strokeStyle = `rgba(74, 222, 128, ${beamAlpha + 0.25})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 18, 44, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // UFO Saucer Body
  // Under-glow
  ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
  ctx.beginPath();
  ctx.ellipse(ufoX, ufoY + 12, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Metallic disc
  ctx.fillStyle = "#94A3B8";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(ufoX, ufoY, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top highlight rim
  ctx.fillStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.ellipse(ufoX, ufoY - 3, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glass alien dome
  const domeGrad = ctx.createRadialGradient(
    ufoX - 6,
    ufoY - 18,
    3,
    ufoX,
    ufoY - 12,
    24
  );
  domeGrad.addColorStop(0, "#BAE6FD");
  domeGrad.addColorStop(0.6, "#38BDF8");
  domeGrad.addColorStop(1, "#0284C7");
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(ufoX, ufoY - 6, 22, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Tiny alien eyes inside dome
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.ellipse(ufoX - 5, ufoY - 13, 2.5, 3.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(ufoX + 5, ufoY - 13, 2.5, 3.5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Rotating neon saucer lights
  const lightColors = ["#4ADE80", "#FACC15", "#F472B6", "#38BDF8"];
  for (let i = 0; i < 5; i++) {
    const lx = ufoX - 30 + i * 15;
    const ly = ufoY + 2 + (i === 0 || i === 4 ? -2 : 2);
    const colIdx = (i + Math.floor(time / 180)) % lightColors.length;
    ctx.fillStyle = lightColors[colIdx];
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Carrying status badge
  if (stage === "carrying") {
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    drawRoundedRect(ctx, ufoX - 66, ufoY - 56, 132, 22, 8);
    ctx.fill();
    ctx.strokeStyle = "#4ADE80";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#86EFAC";
    ctx.font = "800 11px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`🛸 ${player.name} → MARS`, ufoX, ufoY - 41);
  }

  ctx.restore();
}

function drawSecretObject(
  ctx: CanvasRenderingContext2D,
  s: WorldSecret,
  time: number,
  isDiscovered: boolean,
  isNearby: boolean
) {
  ctx.save();
  const pulse = Math.sin(time * 0.005 + s.x) * 3;

  // Ground glow ring
  ctx.fillStyle = isNearby
    ? "rgba(250, 204, 21, 0.28)"
    : "rgba(255, 255, 255, 0.08)";
  ctx.strokeStyle = isNearby ? "#FACC15" : s.accentHex;
  ctx.lineWidth = isNearby ? 3 : 1.8;
  ctx.beginPath();
  ctx.ellipse(s.x, s.y + 12, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (s.id === "secret_cat") {
    // Sleeping orange pixel cat + glowing mini laptop
    ctx.fillStyle = "#FB923C";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(s.x - 6, s.y + 4, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cat head + ears
    ctx.beginPath();
    ctx.arc(s.x - 16, s.y - 3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s.x - 23, s.y - 8);
    ctx.lineTo(s.x - 21, s.y - 16);
    ctx.lineTo(s.x - 15, s.y - 11);
    ctx.moveTo(s.x - 9, s.y - 8);
    ctx.lineTo(s.x - 11, s.y - 16);
    ctx.lineTo(s.x - 16, s.y - 11);
    ctx.fill();
    ctx.stroke();
    // Twitching tail
    ctx.strokeStyle = "#EA580C";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x + 8, s.y + 4);
    ctx.quadraticCurveTo(s.x + 18, s.y - 4 + pulse, s.x + 14, s.y - 12);
    ctx.stroke();
    // Mini laptop
    ctx.fillStyle = "#334155";
    ctx.fillRect(s.x + 8, s.y + 2, 16, 10);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(s.x + 10, s.y + 4, 12, 6);
  } else if (s.id === "secret_duck") {
    // Giant Golden Rubber Duck floating on Cyber Pond
    const dy = s.y + pulse * 0.7;
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(s.x, dy + 4, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s.x - 9, dy - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Orange beak
    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.ellipse(s.x - 19, dy - 7, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Eye
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(s.x - 11, dy - 10, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.id === "secret_terminal") {
    // Retro Matrix CRT Terminal
    ctx.fillStyle = "#1E293B";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, s.x - 18, s.y - 22, 36, 30, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#052E16";
    drawRoundedRect(ctx, s.x - 13, s.y - 17, 26, 20, 3);
    ctx.fill();
    // Blinking green code lines
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(s.x - 10, s.y - 13, 14, 2.5);
    ctx.fillRect(s.x - 10, s.y - 8, 18, 2.5);
    if (Math.floor(time / 350) % 2 === 0) {
      ctx.fillRect(s.x - 10, s.y - 3, 6, 3);
    }
    // Stand
    ctx.fillStyle = "#334155";
    ctx.fillRect(s.x - 12, s.y + 8, 24, 6);
  } else if (s.id === "secret_ufo_pad") {
    // Alien Crop Circle Landing Pad
    const glow = 0.4 + 0.35 * Math.sin(time * 0.005);
    ctx.strokeStyle = `rgba(74, 222, 128, ${glow})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 6, 46, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 6, 26, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#4ADE80";
    ctx.font = "900 13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("UFO", s.x, s.y + 10);
  }

  // Floating Secret Marker (? or ✓)
  const badgeY = s.y - 34 + pulse;
  ctx.fillStyle = isDiscovered ? "#10B981" : s.accentHex;
  ctx.beginPath();
  ctx.arc(s.x, badgeY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#0F172A";
  ctx.font = "900 12px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(isDiscovered ? "✓" : "?", s.x, badgeY + 4.5);

  ctx.restore();
}

function drawAmbientFireflies(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  for (const f of FIREFLIES) {
    const fx = f.baseX + Math.sin(time * 0.001 + f.phase) * 26;
    const fy = f.baseY + Math.cos(time * 0.0012 + f.phase) * 18;
    const alpha = 0.25 + 0.5 * Math.abs(Math.sin(time * 0.002 + f.phase));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCollectibleOrbs(
  ctx: CanvasRenderingContext2D,
  collectedOrbIds: Set<string> | undefined,
  time: number
) {
  ctx.save();
  for (const orb of WORLD_ORBS) {
    if (collectedOrbIds?.has(orb.id)) continue;
    const bob = Math.sin(time * 0.005 + orb.x * 0.05) * 4;
    const oy = orb.y + bob;

    // Ground glow shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(orb.x, orb.y + 13, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer halo
    const halo = ctx.createRadialGradient(orb.x, oy, 2, orb.x, oy, 18);
    halo.addColorStop(0, orb.color);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(orb.x, oy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Pixel crystal diamond
    ctx.fillStyle = orb.color;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(orb.x, oy - 11);
    ctx.lineTo(orb.x + 8, oy);
    ctx.lineTo(orb.x, oy + 11);
    ctx.lineTo(orb.x - 8, oy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright facet
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(orb.x, oy - 6);
    ctx.lineTo(orb.x + 3, oy - 1);
    ctx.lineTo(orb.x, oy + 2);
    ctx.lineTo(orb.x - 3, oy - 1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: WorldParticle[] | undefined
) {
  if (!particles || particles.length === 0) return;
  ctx.save();
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    if (p.text) {
      ctx.font = "900 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3.5;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }
  ctx.restore();
}

function drawQuestGuideArrow(
  ctx: CanvasRenderingContext2D,
  localPlayer: WorldPlayer | undefined,
  localVisitedZones: DivisionId[],
  time: number
) {
  if (!localPlayer) return;
  // Find nearest unvisited building
  let nearest: BuildingZone | null = null;
  let bestDist = Infinity;
  for (const b of BUILDINGS) {
    if (localVisitedZones.includes(b.divisionId)) continue;
    const d = Math.hypot(b.npcX - localPlayer.x, b.npcY - localPlayer.y);
    if (d < bestDist) {
      bestDist = d;
      nearest = b;
    }
  }
  if (!nearest || bestDist < 130) return;

  const angle = Math.atan2(
    nearest.npcY - localPlayer.y,
    nearest.npcX - localPlayer.x
  );
  const orbitR = 44 + Math.sin(time * 0.007) * 3;
  const ax = localPlayer.x + Math.cos(angle) * orbitR;
  const ay = localPlayer.y + Math.sin(angle) * orbitR;

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  ctx.fillStyle = "#FACC15";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-6, -6);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-6, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPortal(
  ctx: CanvasRenderingContext2D,
  p: WorldPortal,
  time: number,
  isNearby: boolean
) {
  ctx.save();
  const rot = time * 0.003;
  const pulse = 1 + Math.sin(time * 0.006) * 0.08;

  // Outer glow halo
  const halo = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 58 * pulse);
  halo.addColorStop(0, p.accentHex);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = isNearby ? 0.65 : 0.42;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 58 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Dark vortex core
  ctx.fillStyle = "#020617";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isNearby ? "#FACC15" : p.accentHex;
  ctx.lineWidth = isNearby ? 4 : 3;
  ctx.stroke();

  // Spinning energy arcs
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, 0.72);
  ctx.rotate(rot);
  ctx.strokeStyle = p.accentHex;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 22, (i * Math.PI * 2) / 3, (i * Math.PI * 2) / 3 + 1.15);
    ctx.stroke();
  }
  ctx.rotate(-rot * 2.1);
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 1.3);
  ctx.stroke();
  ctx.restore();

  // Emoji center
  ctx.font = "20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(p.emoji, p.x, p.y + 7);

  // Label pill
  ctx.font = "800 11.5px 'Plus Jakarta Sans', system-ui, sans-serif";
  const tw = ctx.measureText(p.label).width;
  const bw = tw + 20;
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  drawRoundedRect(ctx, p.x - bw / 2, p.y - 48, bw, 22, 8);
  ctx.fill();
  ctx.strokeStyle = isNearby ? "#FACC15" : p.accentHex;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(p.label, p.x, p.y - 33);

  ctx.restore();
}

function drawStageStation(
  ctx: CanvasRenderingContext2D,
  s: StageStation,
  time: number,
  isCompleted: boolean,
  isNearby: boolean
) {
  ctx.save();
  const bob = Math.sin(time * 0.005 + s.stageNumber) * 3;

  // Illuminated floor pad
  ctx.fillStyle = isNearby
    ? "rgba(250, 204, 21, 0.25)"
    : isCompleted
      ? "rgba(16, 185, 129, 0.2)"
      : "rgba(56, 189, 248, 0.14)";
  ctx.strokeStyle = isNearby
    ? "#FACC15"
    : isCompleted
      ? "#10B981"
      : s.accentHex;
  ctx.lineWidth = isNearby ? 3.5 : 2.2;
  ctx.beginPath();
  ctx.ellipse(s.x, s.y + 18, 52, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Holographic Kiosk Pillar
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, s.x - 28, s.y - 30 + bob * 0.3, 56, 48, 12);
  ctx.fill();
  ctx.strokeStyle = s.accentHex;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner glowing screen
  ctx.fillStyle = `${s.accentHex}33`;
  drawRoundedRect(ctx, s.x - 21, s.y - 23 + bob * 0.3, 42, 34, 8);
  ctx.fill();

  // Emoji icon
  ctx.font = "22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(s.emoji, s.x, s.y + 2 + bob * 0.3);

  // Floating Stage Badge
  const badgeY = s.y - 48 + bob;
  ctx.fillStyle = isCompleted ? "#10B981" : s.accentHex;
  drawRoundedRect(ctx, s.x - 36, badgeY - 11, 72, 20, 8);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#0F172A";
  ctx.font = "900 10.5px 'JetBrains Mono', monospace";
  ctx.fillText(
    isCompleted ? `✓ STAGE ${s.stageNumber}` : `STAGE ${s.stageNumber}`,
    s.x,
    badgeY + 3
  );

  // Station Title Pill
  ctx.font = "800 11.5px 'Plus Jakarta Sans', system-ui, sans-serif";
  const label = s.title;
  const tw = ctx.measureText(label).width;
  const bw = tw + 18;
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  drawRoundedRect(ctx, s.x - bw / 2, s.y + 28, bw, 22, 7);
  ctx.fill();
  ctx.strokeStyle = isNearby ? "#FACC15" : "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(label, s.x, s.y + 43);

  ctx.restore();
}

function drawSubWorldBackground(
  ctx: CanvasRenderingContext2D,
  sub: SubWorldConfig,
  time: number
) {
  ctx.save();
  // Base background
  ctx.fillStyle = sub.bgPrimary;
  ctx.fillRect(0, 0, sub.width, sub.height);

  // Perspective / neon tech grid
  const step = 64;
  ctx.strokeStyle = sub.bgGrid;
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx <= sub.width; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, sub.height);
    ctx.stroke();
  }
  for (let gy = 0; gy <= sub.height; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(sub.width, gy);
    ctx.stroke();
  }

  // Room / Dimension Glowing Perimeter Frame
  ctx.strokeStyle = sub.accentHex;
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 20, 20, sub.width - 40, sub.height - 40, 24);
  ctx.stroke();

  // Top Wall Header Banner
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  drawRoundedRect(ctx, sub.width / 2 - 230, 44, 460, 56, 16);
  ctx.fill();
  ctx.strokeStyle = sub.accentHex;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(sub.name.toUpperCase(), sub.width / 2, 70);
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 12px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(sub.subtitle, sub.width / 2, 90);

  // Connecting Guided Tour Path: Stage 1 -> Stage 2 -> Stage 3
  if (sub.stages.length >= 3) {
    const [s1, s2, s3] = sub.stages;
    ctx.strokeStyle = `${sub.accentHex}55`;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sub.spawnX, sub.spawnY);
    ctx.lineTo(s1.x, s1.y + 18);
    ctx.lineTo(s2.x, s2.y + 18);
    ctx.lineTo(s3.x, s3.y + 18);
    ctx.lineTo(sub.spawnX, sub.spawnY);
    ctx.stroke();

    // Animated flowing data pulse along the path
    ctx.strokeStyle = sub.accentHex;
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 20]);
    ctx.lineDashOffset = -(time * 0.05);
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y + 18);
    ctx.lineTo(s2.x, s2.y + 18);
    ctx.lineTo(s3.x, s3.y + 18);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Theme-specific floating ambiance
  if (sub.theme === "cyber") {
    // Flowing neon data streams
    ctx.fillStyle = "rgba(6, 182, 212, 0.35)";
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 197 + time * 0.09) % (sub.width - 120)) + 60;
      const ry = 130 + ((i * 83) % (sub.height - 260));
      ctx.fillRect(rx, ry, 28, 3);
    }
  } else if (sub.theme === "ai") {
    // Pulsing neural network nodes in background
    for (let i = 0; i < 10; i++) {
      const nx = 140 + ((i * 211) % (sub.width - 280));
      const ny = 150 + ((i * 137) % (sub.height - 300));
      const r = 5 + Math.sin(time * 0.004 + i) * 2.5;
      ctx.fillStyle = "rgba(192, 132, 252, 0.32)";
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Cozy Studio Carpet in Center of Building Interior
    ctx.fillStyle = `${sub.accentHex}1A`;
    drawRoundedRect(ctx, sub.width / 2 - 260, sub.height / 2 - 90, 520, 260, 28);
    ctx.fill();
    ctx.strokeStyle = `${sub.accentHex}44`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

function drawOrbList(
  ctx: CanvasRenderingContext2D,
  orbs: { id: string; x: number; y: number; color: string }[],
  collectedOrbIds: Set<string> | undefined,
  time: number
) {
  ctx.save();
  for (const orb of orbs) {
    if (collectedOrbIds?.has(orb.id)) continue;
    const bob = Math.sin(time * 0.005 + orb.x * 0.05) * 4;
    const oy = orb.y + bob;

    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(orb.x, orb.y + 13, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const halo = ctx.createRadialGradient(orb.x, oy, 2, orb.x, oy, 18);
    halo.addColorStop(0, orb.color);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(orb.x, oy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = orb.color;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(orb.x, oy - 11);
    ctx.lineTo(orb.x + 8, oy);
    ctx.lineTo(orb.x, oy + 11);
    ctx.lineTo(orb.x - 8, oy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(orb.x, oy - 6);
    ctx.lineTo(orb.x + 3, oy - 1);
    ctx.lineTo(orb.x, oy + 2);
    ctx.lineTo(orb.x - 3, oy - 1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTypingArena(
  ctx: CanvasRenderingContext2D,
  time: number,
  isNearby: boolean
) {
  const { x, y } = TYPING_ARENA;
  const bob = Math.sin(time * 0.006) * 4;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.005);
  ctx.save();

  // Outer golden-cyan beacon ring (impossible to miss right after spawn!)
  const halo = ctx.createRadialGradient(x, y + 6, 12, x, y + 6, 95);
  halo.addColorStop(0, "rgba(250, 204, 21, 0.32)");
  halo.addColorStop(0.55, "rgba(34, 211, 238, 0.18)");
  halo.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y + 6, 95, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing outer ring
  ctx.strokeStyle = `rgba(250, 204, 21, ${0.4 + pulse * 0.5})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 76 + pulse * 8, 35 + pulse * 4, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Illuminated arcade stage pad
  ctx.fillStyle = isNearby
    ? "rgba(250, 204, 21, 0.34)"
    : "rgba(6, 182, 212, 0.24)";
  ctx.strokeStyle = isNearby ? "#FDE047" : "#22D3EE";
  ctx.lineWidth = isNearby ? 4.5 : 3;
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 68, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arcade Kiosk Cabinet
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, x - 38, y - 36, 76, 54, 12);
  ctx.fill();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Glowing Screen
  ctx.fillStyle = "#083344";
  drawRoundedRect(ctx, x - 30, y - 28, 60, 28, 6);
  ctx.fill();

  // Animated typing cursor bars on screen
  const barW = 16 + Math.sin(time * 0.01) * 10;
  ctx.fillStyle = "#38BDF8";
  ctx.fillRect(x - 23, y - 21, barW, 4.5);
  ctx.fillStyle = "#4ADE80";
  ctx.fillRect(x - 23, y - 13, 34, 4.5);
  ctx.fillStyle = "#FACC15";
  ctx.fillRect(x + 15, y - 21, 8, 12);

  // Mini pixel keyboard deck
  ctx.fillStyle = "#334155";
  drawRoundedRect(ctx, x - 26, y + 4, 52, 11, 3);
  ctx.fill();
  ctx.fillStyle = "#F8FAFC";
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(x - 21 + i * 7.5, y + 7, 4.5, 4.5);
  }

  // Prominent Floating Gold Doorprize Banner
  const badgeY = y - 54 + bob;
  ctx.fillStyle = "#FACC15";
  drawRoundedRect(ctx, x - 78, badgeY - 12, 156, 23, 9);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#0F172A";
  ctx.font = "900 10.5px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🎁 DOORPRIZE FAST TYPING!", x, badgeY + 3.5);

  // Bottom Stage Label
  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  drawRoundedRect(ctx, x - 82, y + 32, 164, 22, 8);
  ctx.fill();
  ctx.strokeStyle = isNearby ? "#FACC15" : "#22D3EE";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#FEF08A";
  ctx.font = "800 11px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("⌨️ KETIK CEPAT & MENANG!", x, y + 47);

  ctx.restore();
}

export interface RenderWorldOptions {
  ctx: CanvasRenderingContext2D;
  canvasWidth: number;
  canvasHeight: number;
  mapId?: WorldMapId;
  players: WorldPlayer[];
  localVisitedZones: DivisionId[];
  nearbyBuildingId: DivisionId | null;
  discoveredSecrets?: Set<SecretId>;
  nearbySecretId?: SecretId | null;
  completedStageIds?: Set<string>;
  nearbyStageId?: string | null;
  nearbyPortalId?: string | null;
  nearbyTypingArena?: boolean;
  selectedPlayerId?: string | null;
  collectedOrbIds?: Set<string>;
  particles?: WorldParticle[];
  cameraMode: "follow" | "fit";
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  time: number;
}

export function renderRpgWorld({
  ctx,
  canvasWidth,
  canvasHeight,
  mapId = "overworld",
  players,
  localVisitedZones,
  nearbyBuildingId,
  discoveredSecrets,
  nearbySecretId,
  completedStageIds,
  nearbyStageId,
  nearbyPortalId,
  nearbyTypingArena = false,
  selectedPlayerId,
  collectedOrbIds,
  particles,
  cameraMode,
  cameraX = WORLD_WIDTH / 2,
  cameraY = WORLD_HEIGHT / 2,
  zoom = 1,
  time,
}: RenderWorldOptions) {
  const { width: mapW, height: mapH } = getMapDimensions(mapId);

  ctx.save();
  ctx.fillStyle = "#090F1D";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (cameraMode === "fit") {
    const scale = Math.min(canvasWidth / mapW, canvasHeight / mapH);
    const offsetX = (canvasWidth - mapW * scale) / 2;
    const offsetY = (canvasHeight - mapH * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
  } else {
    const viewW = canvasWidth / zoom;
    const viewH = canvasHeight / zoom;
    const clampedCamX = Math.max(
      viewW / 2,
      Math.min(mapW - viewW / 2, cameraX)
    );
    const clampedCamY = Math.max(
      viewH / 2,
      Math.min(mapH - viewH / 2, cameraY)
    );
    const tx = viewW >= mapW ? (viewW - mapW) / 2 : viewW / 2 - clampedCamX;
    const ty = viewH >= mapH ? (viewH - mapH) / 2 : viewH / 2 - clampedCamY;
    ctx.scale(zoom, zoom);
    ctx.translate(Math.round(tx), Math.round(ty));
  }

  if (mapId === "overworld") {
    // 1. Terrain, roads, plaza, benches, flowers, fountain, Cyber Pond
    drawTerrain(ctx, time);

    // 2. Buildings + animated decorations + NPC Mentors
    for (const b of BUILDINGS) {
      drawBuilding(
        ctx,
        b,
        time,
        localVisitedZones.includes(b.divisionId),
        nearbyBuildingId === b.divisionId
      );
    }

    // 2.3 Dimensional IT Portals on Overworld
    for (const portal of OVERWORLD_PORTALS) {
      drawPortal(ctx, portal, time, nearbyPortalId === portal.id);
    }

    // 2.4 Interactive Fast Typing RPL Arena Stage
    drawTypingArena(ctx, time, nearbyTypingArena);

    // 2.5 Easter Egg Secret Landmarks
    for (const s of WORLD_SECRETS) {
      drawSecretObject(
        ctx,
        s,
        time,
        Boolean(discoveredSecrets?.has(s.id)),
        nearbySecretId === s.id
      );
    }

    // 2.6 Collectible Tech Crystals (in gameplay mode)
    if (cameraMode === "follow") {
      drawCollectibleOrbs(ctx, collectedOrbIds, time);
    }

    // 3. Depth-sorted entities
    type Drawable = { y: number; draw: () => void };
    const drawables: Drawable[] = [];

    for (const tree of WORLD_TREES) {
      drawables.push({
        y: tree.y + 14,
        draw: () => drawTree(ctx, tree.x, tree.y, tree.radius, tree.variant),
      });
    }

    for (const lamp of WORLD_LAMPS) {
      drawables.push({
        y: lamp.y,
        draw: () => drawLamp(ctx, lamp.x, lamp.y, time),
      });
    }

    for (const player of players) {
      drawables.push({
        y: player.y + 12,
        draw: () =>
          drawPlayer(ctx, player, time, selectedPlayerId === player.id),
      });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    // 3.4 Overhead UFO Abduction Saucers & Tractor Beams
    for (const player of players) {
      if (player.ufoStage && player.ufoStage !== "none") {
        drawUfoAbduction(ctx, player, time);
      }
    }

    // 3.5 Directional Quest Guide Arrow around local player
    if (cameraMode === "follow") {
      const localPlayer = players.find((p) => p.isLocal);
      drawQuestGuideArrow(ctx, localPlayer, localVisitedZones, time);
    }

    // 4. Particles & Ambient Fireflies
    drawParticles(ctx, particles);
    drawAmbientFireflies(ctx, time);
  } else {
    // ================= SUB-WORLD (IT DIMENSION OR BUILDING INTERIOR) =================
    const sub = SUB_WORLDS[mapId];
    drawSubWorldBackground(ctx, sub, time);

    // Portals (Exit Door / Cross-Dimension Warp)
    for (const portal of sub.portals) {
      drawPortal(ctx, portal, time, nearbyPortalId === portal.id);
    }

    // Interactive Stage Stations (Stage 1 -> Stage 2 -> Stage 3)
    for (const stage of sub.stages) {
      drawStageStation(
        ctx,
        stage,
        time,
        Boolean(completedStageIds?.has(stage.id)),
        nearbyStageId === stage.id
      );
    }

    // Collectible orbs inside the sub-world
    if (cameraMode === "follow") {
      drawOrbList(ctx, sub.orbs, collectedOrbIds, time);
    }

    // Depth-sorted players in this room/dimension
    const sortedPlayers = [...players].sort((a, b) => a.y - b.y);
    for (const player of sortedPlayers) {
      drawPlayer(ctx, player, time, selectedPlayerId === player.id);
    }

    // UFOs if someone goes AFK inside a dimension too!
    for (const player of players) {
      if (player.ufoStage && player.ufoStage !== "none") {
        drawUfoAbduction(ctx, player, time);
      }
    }

    drawParticles(ctx, particles);
  }

  ctx.restore();
}
