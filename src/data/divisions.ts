import { DivisionId, DivisionInfo, ZoneId } from "@/types/visitor";

export const DIVISIONS: DivisionInfo[] = [
  {
    id: "web-app",
    name: "Web & App Builder",
    shortName: "Web & App",
    analogy: "Arsitek & Kontraktor Digital",
    coreWork:
      "Membangun website dan aplikasi HP yang dipakai banyak orang setiap hari.",
    examples: "Portal sekolah, toko online, aplikasi pemesanan tiket.",
    bestFor:
      "Suka ngulik cara kerja aplikasi dan ingin bikin produk sendiri.",
    accentHex: "#3B82F6",
    bgRgba: "rgba(59, 130, 246, 0.14)",
    badgeTextHex: "#93C5FD",
    x: 20,
    y: 24,
  },
  {
    id: "ui-ux",
    name: "UI/UX Designer",
    shortName: "UI/UX",
    analogy: "Desainer Interior Aplikasi",
    coreWork:
      "Mengatur warna, tombol, dan tata letak supaya aplikasi cantik serta gampang dipakai.",
    examples: "Tampilan antarmuka aplikasi musik, ikon, dan prototipe layar.",
    bestFor:
      "Suka menggambar, peka warna, atau gampang kesal lihat aplikasi ribet.",
    accentHex: "#F43F5E",
    bgRgba: "rgba(244, 63, 94, 0.14)",
    badgeTextHex: "#FDA4AF",
    x: 50,
    y: 22,
  },
  {
    id: "cloud-db",
    name: "Database & Cloud",
    shortName: "Database & Cloud",
    analogy: "Pustakawan Data Super Cepat",
    coreWork:
      "Menyimpan dan menjaga jutaan data akun, skor, dan chat agar tetap aman secara online.",
    examples: "Sistem login akun, papan skor realtime, penyimpanan cloud.",
    bestFor:
      "Suka hal yang rapi, terstruktur, dan tertarik sistem di balik layar.",
    accentHex: "#10B981",
    bgRgba: "rgba(16, 185, 129, 0.14)",
    badgeTextHex: "#6EE7B7",
    x: 80,
    y: 24,
  },
  {
    id: "game-dev",
    name: "Game & Interactive Dev",
    shortName: "Game Dev",
    analogy: "Sutradara Dunia Game",
    coreWork:
      "Merancang dunia game, gerakan karakter, aturan skor, dan efek seru.",
    examples: "Game RPG edukasi, simulasi interaktif, mini-game browser.",
    bestFor:
      "Hobi main game dan penasaran cara bikin mekanik di baliknya.",
    accentHex: "#8B5CF6",
    bgRgba: "rgba(139, 92, 246, 0.14)",
    badgeTextHex: "#C4B5FD",
    x: 28,
    y: 56,
  },
  {
    id: "qa-sec",
    name: "QA & Bug Hunter",
    shortName: "QA & Security",
    analogy: "Detektif Pemburu Error",
    coreWork:
      "Menguji aplikasi dan mencari celah error sebelum dipakai oleh pengguna umum.",
    examples: "Pengujian keamanan web, laporan bug game, validasi sistem.",
    bestFor:
      "Teliti, kritis, dan jago menemukan kesalahan kecil yang dilewatkan orang.",
    accentHex: "#F59E0B",
    bgRgba: "rgba(245, 158, 11, 0.14)",
    badgeTextHex: "#FCD34D",
    x: 72,
    y: 56,
  },
];

export const DIVISION_MAP: Record<DivisionId, DivisionInfo> = DIVISIONS.reduce(
  (acc, div) => {
    acc[div.id] = div;
    return acc;
  },
  {} as Record<DivisionId, DivisionInfo>
);

export const LOBBY_COORDS = { x: 50, y: 82 };

export function getZoneCoords(zone: ZoneId): { x: number; y: number } {
  if (zone === "lobby") {
    return LOBBY_COORDS;
  }
  const found = DIVISION_MAP[zone as DivisionId];
  return found ? { x: found.x, y: found.y } : LOBBY_COORDS;
}

export function getZoneLabel(zone: ZoneId): string {
  if (zone === "lobby") return "Spawn Lobby";
  return DIVISION_MAP[zone as DivisionId]?.name ?? "Spawn Lobby";
}

export const VIP_THRESHOLD = 3;
