export interface TypingPrompt {
  text: string;
  category: "Web" | "Game" | "Cloud" | "UI/UX" | "QA" | "AI";
}

/**
 * Pool kata & frasa pendek bertema RPL (Rekayasa Perangkat Lunak)
 * Dirancang ramah untuk keyboard HP maupun laptop anak SMP.
 */
export const RPL_TYPING_PROMPTS: TypingPrompt[] = [
  { text: "coding rpl seru", category: "Web" },
  { text: "html css javascript", category: "Web" },
  { text: "react nextjs web", category: "Web" },
  { text: "bikin aplikasi hp", category: "Web" },
  { text: "website sekolah", category: "Web" },
  { text: "tailwind css rapi", category: "Web" },
  { text: "frontend backend", category: "Web" },
  { text: "deploy ke internet", category: "Web" },
  { text: "desain ui ux", category: "UI/UX" },
  { text: "warna estetik figma", category: "UI/UX" },
  { text: "tombol mudah diklik", category: "UI/UX" },
  { text: "prototipe layar hp", category: "UI/UX" },
  { text: "ikon aplikasi keren", category: "UI/UX" },
  { text: "sketsa wireframe", category: "UI/UX" },
  { text: "tampilan ramah user", category: "UI/UX" },
  { text: "database cloud aman", category: "Cloud" },
  { text: "server online 24 jam", category: "Cloud" },
  { text: "sinkron realtime", category: "Cloud" },
  { text: "simpan data akun", category: "Cloud" },
  { text: "papan skor live", category: "Cloud" },
  { text: "backup data cloud", category: "Cloud" },
  { text: "kabel fiber optik", category: "Cloud" },
  { text: "bikin game pixel", category: "Game" },
  { text: "animasi karakter rpg", category: "Game" },
  { text: "fisika lompat game", category: "Game" },
  { text: "misi rahasia peta", category: "Game" },
  { text: "skor tinggi juara", category: "Game" },
  { text: "efek suara retro", category: "Game" },
  { text: "multiplayer satu server", category: "Game" },
  { text: "detektif bug hunter", category: "QA" },
  { text: "cari glitch error", category: "QA" },
  { text: "keamanan siber kuat", category: "QA" },
  { text: "firewall anti hacker", category: "QA" },
  { text: "uji coba aplikasi", category: "QA" },
  { text: "enkripsi password", category: "QA" },
  { text: "bebek karet debug", category: "QA" },
  { text: "belajar ai python", category: "AI" },
  { text: "robot pintar iot", category: "AI" },
  { text: "jaringan saraf ai", category: "AI" },
  { text: "prompt coding cepat", category: "AI" },
  { text: "masa depan teknologi", category: "AI" },
  { text: "sensor rumah pintar", category: "AI" },
  { text: "anak rpl kreatif", category: "Web" },
  { text: "ctrl z penyelamat", category: "QA" },
  { text: "level up jadi pro", category: "Game" },
];

export function shuffleTypingPrompts(): TypingPrompt[] {
  const arr = [...RPL_TYPING_PROMPTS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
