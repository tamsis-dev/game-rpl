import { DivisionId, DivisionInfo } from "@/types/visitor";
import { DIVISION_MAP } from "@/data/divisions";

export const WORLD_WIDTH = 3600;
export const WORLD_HEIGHT = 2400;

export const SPAWN_POINT = { x: 1800, y: 1260 };
export const PLAYER_RADIUS = 16;
export const PLAYER_SPEED = 265; // px per second (snappy across 3600x2400)
export const DASH_SPEED_MULT = 1.95;
export const INTERACT_RADIUS = 115;
export const DOOR_ENTER_RADIUS = 62;
export const SECRET_INTERACT_RADIUS = 95;
export const PLAYER_INTERACT_RADIUS = 125;
export const ORB_PICKUP_RADIUS = 34;

export interface RectCollider {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MentorQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  correctFeedback: string;
  wrongHint: string;
}

export interface BuildingZone {
  divisionId: DivisionId;
  division: DivisionInfo;
  bannerImage: string;
  directionHint: string;
  x: number;
  y: number;
  w: number;
  h: number;
  npcName: string;
  npcRole: string;
  npcGreeting: string;
  npcX: number;
  npcY: number;
  portalX: number;
  portalY: number;
  quiz: MentorQuiz;
}

export type SecretId =
  | "secret_cat"
  | "secret_duck"
  | "secret_terminal"
  | "secret_ufo_pad";

export interface WorldSecret {
  id: SecretId;
  name: string;
  emoji: string;
  locationHint: string;
  x: number;
  y: number;
  accentHex: string;
  xp: number;
  title: string;
  story: string;
  funFact: string;
  bubbleText: string;
}

export interface WorldTree {
  x: number;
  y: number;
  radius: number;
  variant: 0 | 1 | 2;
}

export interface WorldLamp {
  x: number;
  y: number;
}

export interface WorldFlower {
  x: number;
  y: number;
  color: string;
}

export interface WorldBench {
  x: number;
  y: number;
}

export interface WorldOrb {
  id: string;
  x: number;
  y: number;
  color: string;
  xp: number;
}

export const DIVISION_IMAGES: Record<DivisionId, string> = {
  "web-app": "/assets/div-web.jpg",
  "ui-ux": "/assets/div-uiux.jpg",
  "cloud-db": "/assets/div-cloud.jpg",
  "game-dev": "/assets/div-game.jpg",
  "qa-sec": "/assets/div-qa.jpg",
};

export const BUILDINGS: BuildingZone[] = [
  {
    divisionId: "web-app",
    division: DIVISION_MAP["web-app"],
    bannerImage: DIVISION_IMAGES["web-app"],
    directionHint: "Barat Laut (Kiri Atas)",
    x: 460,
    y: 310,
    w: 280,
    h: 170,
    npcName: "Kak Arya",
    npcRole: "Mentor Web & App",
    npcGreeting: "Halo! Masuk ke gedung kami untuk melihat 3 Stage bikin aplikasi!",
    npcX: 600,
    npcY: 530,
    portalX: 600,
    portalY: 485,
    quiz: {
      question:
        "Kalau kamu mau bikin aplikasi pesan makanan online di HP & website, siapa yang membangun kodingan aplikasinya?",
      options: ["Web & App Builder", "Tukang Fotokopi", "Operator Proyektor"],
      correctIndex: 0,
      correctFeedback:
        "Tepat banget! Web & App Builder merakit kodingan website dan aplikasi HP dari nol!",
      wrongHint:
        "Hehe hampir! Coba pilih divisi yang jago merakit aplikasi & web ya.",
    },
  },
  {
    divisionId: "ui-ux",
    division: DIVISION_MAP["ui-ux"],
    bannerImage: DIVISION_IMAGES["ui-ux"],
    directionHint: "Utara (Tengah Atas)",
    x: 1660,
    y: 210,
    w: 280,
    h: 170,
    npcName: "Kak Nisa",
    npcRole: "Mentor UI/UX",
    npcGreeting: "Yuk masuk galeri UI/UX buat lihat 3 Stage desain aplikasi estetik!",
    npcX: 1800,
    npcY: 430,
    portalX: 1800,
    portalY: 385,
    quiz: {
      question:
        "Kenapa tombol utama di aplikasi biasanya dibuat besar, rapi, dan warnanya mencolok?",
      options: [
        "Biar gampang dilihat & nyaman diklik pengguna",
        "Biar layar HP cepat penuh",
        "Karena kehabisan warna lain",
      ],
      correctIndex: 0,
      correctFeedback:
        "Keren! Itu rahasia UI/UX Designer: bikin aplikasi cantik sekaligus gampang dipakai!",
      wrongHint:
        "Ups, tujuan utama desain UI/UX adalah kenyamanan pengguna. Coba lagi!",
    },
  },
  {
    divisionId: "cloud-db",
    division: DIVISION_MAP["cloud-db"],
    bannerImage: DIVISION_IMAGES["cloud-db"],
    directionHint: "Timur Laut (Kanan Atas)",
    x: 2860,
    y: 310,
    w: 280,
    h: 170,
    npcName: "Kak Bima",
    npcRole: "Mentor Database & Cloud",
    npcGreeting: "Masuk ke Vault Server kami untuk lihat 3 Stage cara kerja Cloud!",
    npcX: 3000,
    npcY: 530,
    portalX: 3000,
    portalY: 485,
    quiz: {
      question:
        "Di mana data akun, skor game, dan chat online disimpan supaya tidak hilang saat HP dimatikan?",
      options: [
        "Di Database & Server Cloud online",
        "Di dalam baterai HP",
        "Di kertas catatan",
      ],
      correctIndex: 0,
      correctFeedback:
        "Mantap! Database & Cloud menjaga jutaan data tetap aman dan sinkron realtime!",
      wrongHint:
        "Clue: datanya disimpan secara online di internet. Pilih jawaban yang tepat!",
    },
  },
  {
    divisionId: "game-dev",
    division: DIVISION_MAP["game-dev"],
    bannerImage: DIVISION_IMAGES["game-dev"],
    directionHint: "Barat Daya (Kiri Bawah)",
    x: 520,
    y: 1670,
    w: 280,
    h: 170,
    npcName: "Kak Reza",
    npcRole: "Mentor Game Dev",
    npcGreeting: "Masuk ke Arena Game Dev dan pelajari 3 Stage bikin game!",
    npcX: 660,
    npcY: 1890,
    portalX: 660,
    portalY: 1845,
    quiz: {
      question:
        "Supaya karakter di game bisa jalan, lompat, dan tidak tembus tembok, apa yang dibuat oleh Game Dev?",
      options: [
        "Mekanik gerak, fisika, dan aturan game",
        "Cuma menggambar poster saja",
        "Membeli stik baru",
      ],
      correctIndex: 0,
      correctFeedback:
        "GGWP! Game Dev merancang dunia, gerakan karakter, skor, hingga efek seru di game!",
      wrongHint:
        "Belum tepat nih! Coba pilih yang mengatur gerakan & aturan dalam game.",
    },
  },
  {
    divisionId: "qa-sec",
    division: DIVISION_MAP["qa-sec"],
    bannerImage: DIVISION_IMAGES["qa-sec"],
    directionHint: "Tenggara (Kanan Bawah)",
    x: 2800,
    y: 1670,
    w: 280,
    h: 170,
    npcName: "Kak Dinda",
    npcRole: "Mentor QA & Bug Hunter",
    npcGreeting: "Masuk ke Lab QA untuk melihat 3 Stage perburuan bug & keamanan!",
    npcX: 2940,
    npcY: 1890,
    portalX: 2940,
    portalY: 1845,
    quiz: {
      question:
        "Kalau karakter game tiba-tiba error atau bisa menembus tembok secara tidak sengaja, istilah IT-nya apa?",
      options: ["Bug / Glitch", "Fitur Rahasia", "Sinyal Kuat"],
      correctIndex: 0,
      correctFeedback:
        "Jeli banget! QA & Bug Hunter bertugas berburu bug sebelum aplikasi dirilis ke publik!",
      wrongHint:
        "Biasanya gamer menyebut kesalahan program seperti ini dengan istilah 'Bug'!",
    },
  },
];

// 4 Hidden Easter Eggs scattered in the outer biomes of the 3600x2400 RPL World
export const WORLD_SECRETS: WorldSecret[] = [
  {
    id: "secret_cat",
    name: "Kucing Server Misterius",
    emoji: "🐱",
    locationHint: "Hutan Pixel di ujung Barat",
    x: 195,
    y: 1180,
    accentHex: "#FB923C",
    xp: 45,
    title: "Meow! Penjaga Server RPL!",
    story:
      "Kamu menemukan Oyen, si Kucing Server legendaris yang tidur di samping laptop hangat! Konon, selama Oyen tidur pulas, Wi-Fi pameran tidak akan pernah lag.",
    funFact:
      "Fun Fact: Banyak programmer dunia suka memelihara kucing karena menemani begadang saat ngoding!",
    bubbleText: "🐱 Ketemu Oyen si Kucing Server!",
  },
  {
    id: "secret_duck",
    name: "Bebek Karet Debugger",
    emoji: "🦆",
    locationHint: "Dermaga Danau Kode di Selatan",
    x: 1800,
    y: 2045,
    accentHex: "#FACC15",
    xp: 45,
    title: "Kwek! Rubber Duck Debugging!",
    story:
      "Ini adalah Bebek Karet Keramat milik anak RPL! Setiap kali ada error yang bikin pusing, programmer menjelaskan kodingannya ke bebek ini sampai ketemu solusinya.",
    funFact:
      "Fun Fact: Teknik 'Rubber Duck Debugging' benar-benar dipakai programmer profesional di seluruh dunia!",
    bubbleText: "🦆 Curhat ke Bebek Debugger!",
  },
  {
    id: "secret_terminal",
    name: "Terminal Matrix Rahasia",
    emoji: "💻",
    locationHint: "Pojok Rahasia di ujung Timur",
    x: 3405,
    y: 1180,
    accentHex: "#22C55E",
    xp: 55,
    title: "ACCESS GRANTED — Mode Hacker!",
    story:
      "Kamu berhasil membobol Terminal Retro tersembunyi di hutan timur! Di layarnya tertulis mantra sakti anak RPL: 'Ctrl+C, Ctrl+V, dan jangan lupa Ctrl+S!'",
    funFact:
      "Fun Fact: Komputer pertama di dunia dulu ukurannya sebesar satu ruangan kelas penuh!",
    bubbleText: "💻 HACKED! Nemu Terminal Matrix!",
  },
  {
    id: "secret_ufo_pad",
    name: "Lingkaran Misteri UFO",
    emoji: "🛸",
    locationHint: "Padang Misteri di ujung Tenggara",
    x: 3340,
    y: 2170,
    accentHex: "#4ADE80",
    xp: 55,
    title: "Sinyal Alien Terdeteksi!",
    story:
      "Kamu menginjak Landasan Pendaratan UFO Rahasia! Alien RPL sedang memantau siapa saja yang berdiri diam terlalu lama...",
    funFact:
      "Peringatan Rahasia: Kalau kamu AFK lebih dari 25 detik, UFO ini bakal langsung datang menculik avatarmu!",
    bubbleText: "🛸 Memanggil UFO dari Mars!",
  },
];

// 24 Collectible Tech Crystals on the Overworld (plus bonus orbs inside portals & interiors!)
export const WORLD_ORBS: WorldOrb[] = [
  // Around Central Alun-Alun
  { id: "orb_1", x: 1660, y: 1190, color: "#38BDF8", xp: 10 },
  { id: "orb_2", x: 1940, y: 1190, color: "#38BDF8", xp: 10 },
  { id: "orb_3", x: 1800, y: 820, color: "#F43F5E", xp: 10 },
  // West trunk & Portal Cyberspace trail
  { id: "orb_4", x: 1320, y: 1180, color: "#06B6D4", xp: 10 },
  { id: "orb_5", x: 600, y: 890, color: "#3B82F6", xp: 10 },
  { id: "orb_6", x: 400, y: 600, color: "#60A5FA", xp: 15 },
  // Near UI/UX (North)
  { id: "orb_7", x: 1540, y: 490, color: "#FB7185", xp: 15 },
  { id: "orb_8", x: 2060, y: 490, color: "#FB7185", xp: 15 },
  // East trunk & Portal AI trail
  { id: "orb_9", x: 2280, y: 1180, color: "#A855F7", xp: 10 },
  { id: "orb_10", x: 3000, y: 890, color: "#10B981", xp: 10 },
  { id: "orb_11", x: 3200, y: 600, color: "#34D399", xp: 15 },
  // South-West (Game Dev)
  { id: "orb_12", x: 620, y: 1520, color: "#8B5CF6", xp: 10 },
  { id: "orb_13", x: 960, y: 1940, color: "#A78BFA", xp: 15 },
  // South-East (QA & Bug Hunter)
  { id: "orb_14", x: 2980, y: 1520, color: "#F59E0B", xp: 10 },
  { id: "orb_15", x: 2640, y: 1940, color: "#FBBF24", xp: 15 },
  // Outer exploration trails
  { id: "orb_16", x: 330, y: 1180, color: "#FB923C", xp: 20 },
  { id: "orb_17", x: 1800, y: 1680, color: "#38BDF8", xp: 15 },
  { id: "orb_18", x: 1450, y: 2120, color: "#22D3EE", xp: 20 },
  { id: "orb_19", x: 2150, y: 2120, color: "#22D3EE", xp: 20 },
  { id: "orb_20", x: 3260, y: 1180, color: "#4ADE80", xp: 20 },
  { id: "orb_21", x: 3210, y: 2030, color: "#A3E635", xp: 20 },
  { id: "orb_22", x: 1800, y: 115, color: "#F472B6", xp: 25 },
  { id: "orb_23", x: 1060, y: 1050, color: "#06B6D4", xp: 15 },
  { id: "orb_24", x: 2540, y: 1050, color: "#C084FC", xp: 15 },
];

export function getLevelFromXp(xp: number): {
  level: number;
  title: string;
  nextThreshold: number;
  prevThreshold: number;
} {
  if (xp >= 800)
    return {
      level: 7,
      title: "Mythic Architect",
      prevThreshold: 800,
      nextThreshold: 1100,
    };
  if (xp >= 550)
    return {
      level: 6,
      title: "Grandmaster RPL",
      prevThreshold: 550,
      nextThreshold: 800,
    };
  if (xp >= 380)
    return {
      level: 5,
      title: "RPL Legend",
      prevThreshold: 380,
      nextThreshold: 550,
    };
  if (xp >= 240)
    return {
      level: 4,
      title: "Pro Dev",
      prevThreshold: 240,
      nextThreshold: 380,
    };
  if (xp >= 130)
    return {
      level: 3,
      title: "Tech Explorer",
      prevThreshold: 130,
      nextThreshold: 240,
    };
  if (xp >= 50)
    return {
      level: 2,
      title: "Junior Coder",
      prevThreshold: 50,
      nextThreshold: 130,
    };
  return { level: 1, title: "Newbie", prevThreshold: 0, nextThreshold: 50 };
}

export const FOUNTAIN = {
  x: 1800,
  y: 1140,
  radius: 52,
};

// Interactive Fast Typing Doorprize Stage — placed right in front of Spawn Plaza!
export const TYPING_ARENA = {
  x: 1800,
  y: 1370,
  radius: 105,
};

// South Cyber Pond ("Danau Kode") with wooden pier leading to Rubber Duck
export const CYBER_POND = {
  x: 1800,
  y: 2150,
  rx: 250,
  ry: 120,
};

export const WORLD_BENCHES: WorldBench[] = [
  { x: 1655, y: 1045 },
  { x: 1945, y: 1045 },
  { x: 1655, y: 1325 },
  { x: 1945, y: 1325 },
  { x: 1545, y: 1980 },
  { x: 2055, y: 1980 },
];

export const WORLD_TREES: WorldTree[] = [
  // West Pixel Forest
  { x: 115, y: 180, radius: 32, variant: 0 },
  { x: 135, y: 490, radius: 30, variant: 1 },
  { x: 110, y: 820, radius: 34, variant: 2 },
  { x: 130, y: 1030, radius: 28, variant: 0 },
  { x: 130, y: 1330, radius: 30, variant: 1 },
  { x: 145, y: 1680, radius: 32, variant: 2 },
  { x: 160, y: 2050, radius: 34, variant: 0 },
  // East Glitch Forest
  { x: 3480, y: 190, radius: 32, variant: 1 },
  { x: 3470, y: 520, radius: 34, variant: 0 },
  { x: 3485, y: 860, radius: 30, variant: 2 },
  { x: 3475, y: 1380, radius: 32, variant: 1 },
  { x: 3480, y: 1740, radius: 30, variant: 0 },
  // Inner campus groves
  { x: 1160, y: 340, radius: 30, variant: 2 },
  { x: 1240, y: 690, radius: 28, variant: 0 },
  { x: 2440, y: 340, radius: 30, variant: 1 },
  { x: 2360, y: 690, radius: 28, variant: 2 },
  { x: 1120, y: 1580, radius: 30, variant: 1 },
  { x: 2480, y: 1580, radius: 30, variant: 0 },
  { x: 1240, y: 2080, radius: 32, variant: 2 },
  { x: 2360, y: 2080, radius: 32, variant: 1 },
  { x: 920, y: 920, radius: 28, variant: 1 },
  { x: 2680, y: 920, radius: 28, variant: 2 },
  { x: 320, y: 2220, radius: 32, variant: 0 },
  { x: 860, y: 2260, radius: 30, variant: 2 },
  { x: 2740, y: 2260, radius: 30, variant: 1 },
  { x: 1420, y: 180, radius: 26, variant: 0 },
  { x: 2180, y: 180, radius: 26, variant: 2 },
];

export const WORLD_LAMPS: WorldLamp[] = [
  { x: 1610, y: 1070 },
  { x: 1990, y: 1070 },
  { x: 1610, y: 1300 },
  { x: 1990, y: 1300 },
  { x: 820, y: 600 },
  { x: 2780, y: 600 },
  { x: 860, y: 1870 },
  { x: 2740, y: 1870 },
  { x: 1715, y: 740 },
  { x: 1885, y: 740 },
  { x: 1715, y: 1680 },
  { x: 1885, y: 1680 },
  { x: 1060, y: 1090 },
  { x: 2540, y: 1090 },
];

export const WORLD_FLOWERS: WorldFlower[] = [
  { x: 1420, y: 860, color: "#F472B6" },
  { x: 1448, y: 880, color: "#FACC15" },
  { x: 1405, y: 895, color: "#38BDF8" },
  { x: 2170, y: 860, color: "#FACC15" },
  { x: 2195, y: 882, color: "#FB7185" },
  { x: 2155, y: 898, color: "#A78BFA" },
  { x: 1260, y: 1380, color: "#F472B6" },
  { x: 1290, y: 1400, color: "#FACC15" },
  { x: 2310, y: 1380, color: "#38BDF8" },
  { x: 2340, y: 1400, color: "#FACC15" },
  { x: 1550, y: 1840, color: "#FB7185" },
  { x: 1580, y: 1865, color: "#FACC15" },
  { x: 2020, y: 1840, color: "#A78BFA" },
  { x: 2050, y: 1865, color: "#34D399" },
  { x: 360, y: 940, color: "#FACC15" },
  { x: 390, y: 965, color: "#F472B6" },
  { x: 3240, y: 940, color: "#38BDF8" },
  { x: 3210, y: 965, color: "#FACC15" },
  { x: 3120, y: 2120, color: "#4ADE80" },
  { x: 3155, y: 2145, color: "#A3E635" },
];

export const BUILDING_COLLIDERS: RectCollider[] = BUILDINGS.map((b) => ({
  x: b.x + 8,
  y: b.y + 30,
  w: b.w - 16,
  h: b.h - 34,
}));

export function moveWithCollisions(
  x: number,
  y: number,
  dx: number,
  dy: number
): { x: number; y: number } {
  const tryPos = (nx: number, ny: number): boolean => {
    const pad = PLAYER_RADIUS + 26;
    if (
      nx < pad ||
      nx > WORLD_WIDTH - pad ||
      ny < pad ||
      ny > WORLD_HEIGHT - pad
    ) {
      return false;
    }

    for (const rect of BUILDING_COLLIDERS) {
      const closestX = Math.max(rect.x, Math.min(nx, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(ny, rect.y + rect.h));
      const distSq = (nx - closestX) ** 2 + (ny - closestY) ** 2;
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        return false;
      }
    }

    // Central Fountain
    const fDistSq = (nx - FOUNTAIN.x) ** 2 + (ny - FOUNTAIN.y) ** 2;
    const minFDist = FOUNTAIN.radius + PLAYER_RADIUS;
    if (fDistSq < minFDist * minFDist) {
      return false;
    }

    // Cyber Pond water collision (except wooden pier walkway at center-top)
    const onPier =
      nx >= CYBER_POND.x - 40 &&
      nx <= CYBER_POND.x + 40 &&
      ny >= CYBER_POND.y - CYBER_POND.ry - 26 &&
      ny <= CYBER_POND.y - 36;
    if (!onPier) {
      const ex = (nx - CYBER_POND.x) / (CYBER_POND.rx + PLAYER_RADIUS * 0.6);
      const ey = (ny - CYBER_POND.y) / (CYBER_POND.ry + PLAYER_RADIUS * 0.6);
      if (ex * ex + ey * ey < 1) {
        return false;
      }
    }

    for (const tree of WORLD_TREES) {
      const trunkY = tree.y + 12;
      const tDistSq = (nx - tree.x) ** 2 + (ny - trunkY) ** 2;
      const minTDist = 14 + PLAYER_RADIUS;
      if (tDistSq < minTDist * minTDist) {
        return false;
      }
    }

    return true;
  };

  let nextX = x;
  let nextY = y;

  if (dx !== 0 && tryPos(x + dx, y)) {
    nextX = x + dx;
  }
  if (dy !== 0 && tryPos(nextX, y + dy)) {
    nextY = y + dy;
  }

  return { x: nextX, y: nextY };
}

export function findNearbyBuilding(x: number, y: number): BuildingZone | null {
  let closest: BuildingZone | null = null;
  let bestDist = INTERACT_RADIUS;

  for (const b of BUILDINGS) {
    const dist = Math.hypot(x - b.npcX, y - b.npcY);
    if (dist < bestDist) {
      bestDist = dist;
      closest = b;
    }
  }
  return closest;
}

export function findNearbySecret(x: number, y: number): WorldSecret | null {
  let closest: WorldSecret | null = null;
  let bestDist = SECRET_INTERACT_RADIUS;

  for (const s of WORLD_SECRETS) {
    const dist = Math.hypot(x - s.x, y - s.y);
    if (dist < bestDist) {
      bestDist = dist;
      closest = s;
    }
  }
  return closest;
}
