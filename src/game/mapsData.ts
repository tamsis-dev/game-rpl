import { DivisionId } from "@/types/visitor";

export type WorldMapId =
  | "overworld"
  | "cyber-net"
  | "ai-lab"
  | "interior-web-app"
  | "interior-ui-ux"
  | "interior-cloud-db"
  | "interior-game-dev"
  | "interior-qa-sec";

export interface WorldPortal {
  id: string;
  label: string;
  subtitle: string;
  emoji: string;
  x: number;
  y: number;
  accentHex: string;
  targetMap: WorldMapId;
  targetX: number;
  targetY: number;
}

export interface StageStation {
  id: string;
  stageNumber: number;
  title: string;
  emoji: string;
  x: number;
  y: number;
  accentHex: string;
  xp: number;
  summary: string;
  details: string[];
  proTip: string;
}

export interface SubWorldConfig {
  id: Exclude<WorldMapId, "overworld">;
  name: string;
  subtitle: string;
  theme: "cyber" | "ai" | "interior";
  divisionId?: DivisionId;
  width: number;
  height: number;
  bgPrimary: string;
  bgGrid: string;
  accentHex: string;
  spawnX: number;
  spawnY: number;
  portals: WorldPortal[];
  stages: StageStation[];
  orbs: { id: string; x: number; y: number; color: string; xp: number }[];
}

export const OVERWORLD_PORTALS: WorldPortal[] = [
  {
    id: "portal-to-cyber",
    label: "Portal Cyberspace",
    subtitle: "Masuk ke Dunia Internet & Jaringan",
    emoji: "🌐",
    x: 1060,
    y: 1180,
    accentHex: "#06B6D4",
    targetMap: "cyber-net",
    targetX: 800,
    targetY: 940,
  },
  {
    id: "portal-to-ai",
    label: "Portal Dimensi AI",
    subtitle: "Masuk ke Dunia AI & Robotika",
    emoji: "🤖",
    x: 2540,
    y: 1180,
    accentHex: "#A855F7",
    targetMap: "ai-lab",
    targetX: 800,
    targetY: 940,
  },
];

export const SUB_WORLDS: Record<
  Exclude<WorldMapId, "overworld">,
  SubWorldConfig
> = {
  "cyber-net": {
    id: "cyber-net",
    name: "Dunia Cyberspace & Internet",
    subtitle: "Menjelajah ke dalam jaringan kabel & server dunia!",
    theme: "cyber",
    width: 1600,
    height: 1100,
    bgPrimary: "#041224",
    bgGrid: "rgba(6, 182, 212, 0.22)",
    accentHex: "#06B6D4",
    spawnX: 800,
    spawnY: 940,
    portals: [
      {
        id: "cyber-exit",
        label: "Kembali ke Kampus RPL",
        subtitle: "Keluar dari Dunia Cyberspace",
        emoji: "🌀",
        x: 800,
        y: 1015,
        accentHex: "#38BDF8",
        targetMap: "overworld",
        targetX: 1060,
        targetY: 1265,
      },
      {
        id: "cyber-to-ai",
        label: "Warp ke Dimensi AI",
        subtitle: "Lompat langsung ke Dunia AI",
        emoji: "🤖",
        x: 1450,
        y: 550,
        accentHex: "#A855F7",
        targetMap: "ai-lab",
        targetX: 200,
        targetY: 550,
      },
    ],
    stages: [
      {
        id: "cyber-stage-1",
        stageNumber: 1,
        title: "Paket Data & Alamat IP",
        emoji: "📦",
        x: 340,
        y: 520,
        accentHex: "#38BDF8",
        xp: 25,
        summary:
          "Setiap foto, video TikTok, atau chat WA yang kamu kirim dipecah jadi jutaan paket data kecil lalu melesat dengan kecepatan cahaya!",
        details: [
          "Setiap HP & komputer punya 'Alamat IP' unik seperti alamat rumah.",
          "Router bertindak seperti kurir super cepat yang mengarahkan paket ke tujuan.",
          "Di tujuan, semua paket dirakit ulang dalam hitungan milidetik!",
        ],
        proTip:
          "Di jurusan RPL, kamu bakal belajar cara aplikasi mengirim & menerima data realtime seperti game online ini!",
      },
      {
        id: "cyber-stage-2",
        stageNumber: 2,
        title: "Perisai Firewall & Enkripsi",
        emoji: "🛡️",
        x: 800,
        y: 300,
        accentHex: "#22C55E",
        xp: 25,
        summary:
          "Di dunia internet ada hacker jahat yang mencoba mencuri password. Firewall & Enkripsi menjaga data tetap aman!",
        details: [
          "Enkripsi mengubah pesan biasa menjadi kode rahasia yang tidak bisa dibaca pencuri.",
          "Firewall menyaring lalu lintas mencurigakan sebelum masuk ke server.",
          "HTTPS (ikon gembok di browser) adalah bukti website sudah terenkripsi!",
        ],
        proTip:
          "Tips aman: jangan pernah pakai password '123456' atau tanggal lahir ya!",
      },
      {
        id: "cyber-stage-3",
        stageNumber: 3,
        title: "Kabel Fiber Optik Bawah Laut",
        emoji: "⚡",
        x: 1260,
        y: 520,
        accentHex: "#06B6D4",
        xp: 25,
        summary:
          "Tahukah kamu? 99% internet dunia tidak lewat satelit, melainkan lewat kabel fiber optik raksasa di dasar samudra!",
        details: [
          "Sinyal internet dikirim dalam bentuk pulsa cahaya di dalam serat kaca tipis.",
          "Data bisa menyeberangi benua dalam waktu kurang dari 0,2 detik.",
          "Server Cloud raksasa menyimpan jutaan game & aplikasi yang kamu mainkan.",
        ],
        proTip:
          "Kalau ping game kamu hijau (di bawah 30ms), artinya jalur data ke server sedang super lancar!",
      },
    ],
    orbs: [
      { id: "cyber_orb_1", x: 560, y: 740, color: "#06B6D4", xp: 15 },
      { id: "cyber_orb_2", x: 1040, y: 740, color: "#06B6D4", xp: 15 },
      { id: "cyber_orb_3", x: 560, y: 360, color: "#38BDF8", xp: 20 },
      { id: "cyber_orb_4", x: 1040, y: 360, color: "#22C55E", xp: 20 },
    ],
  },

  "ai-lab": {
    id: "ai-lab",
    name: "Dimensi AI & Robotika Masa Depan",
    subtitle: "Lihat cara Kecerdasan Buatan & Robot bekerja!",
    theme: "ai",
    width: 1600,
    height: 1100,
    bgPrimary: "#130726",
    bgGrid: "rgba(168, 85, 247, 0.24)",
    accentHex: "#A855F7",
    spawnX: 800,
    spawnY: 940,
    portals: [
      {
        id: "ai-exit",
        label: "Kembali ke Kampus RPL",
        subtitle: "Keluar dari Dimensi AI",
        emoji: "🌀",
        x: 800,
        y: 1015,
        accentHex: "#C084FC",
        targetMap: "overworld",
        targetX: 2540,
        targetY: 1265,
      },
      {
        id: "ai-to-cyber",
        label: "Warp ke Cyberspace",
        subtitle: "Lompat langsung ke Dunia Internet",
        emoji: "🌐",
        x: 150,
        y: 550,
        accentHex: "#06B6D4",
        targetMap: "cyber-net",
        targetX: 1380,
        targetY: 550,
      },
    ],
    stages: [
      {
        id: "ai-stage-1",
        stageNumber: 1,
        title: "Otak AI (Machine Learning)",
        emoji: "🧠",
        x: 340,
        y: 520,
        accentHex: "#C084FC",
        xp: 25,
        summary:
          "AI tidak diberi aturan satu per satu, melainkan belajar dari jutaan contoh gambar, teks, dan suara!",
        details: [
          "Jaringan saraf buatan (Neural Network) meniru cara kerja otak manusia.",
          "Semakin banyak latihan data, AI semakin pintar mengenali pola.",
          "Dipakai di filter kamera, rekomendasi YouTube, hingga terjemahan otomatis.",
        ],
        proTip:
          "Anak RPL bisa melatih model AI sederhana sendiri pakai bahasa Python!",
      },
      {
        id: "ai-stage-2",
        stageNumber: 2,
        title: "Vibe Coding & AI Copilot",
        emoji: "✨",
        x: 800,
        y: 300,
        accentHex: "#F472B6",
        xp: 25,
        summary:
          "Programmer modern tidak bekerja sendirian—mereka berkolaborasi dengan AI untuk membangun aplikasi & game 10x lebih cepat!",
        details: [
          "Kamu merancang ide, logika, dan fitur kerennya.",
          "AI membantu menulis kode, mencari bug, dan membuat aset desain.",
          "Tapi tetap butuh pemahaman RPL supaya kamu bisa mengarahkan AI dengan tepat!",
        ],
        proTip:
          "Game RPG multiplayer yang sedang kamu mainkan ini juga dibuat dengan teknik modern!",
      },
      {
        id: "ai-stage-3",
        stageNumber: 3,
        title: "Robotika & Smart IoT",
        emoji: "🦾",
        x: 1260,
        y: 520,
        accentHex: "#38BDF8",
        xp: 25,
        summary:
          "Gabungan kodingan RPL + sensor elektronik menciptakan robot pintar, drone otomatis, hingga rumah pintar (Smart Home)!",
        details: [
          "Sensor membaca cahaya, suhu, jarak, dan suara di sekitar.",
          "Mikrokontroler (Arduino/ESP32) menjalankan kode yang ditulis anak RPL.",
          "Bisa dipakai bikin tempat sampah otomatis, penyiram tanaman pintar, sampai robot line-follower!",
        ],
        proTip:
          "Suka ngoprek gadget & elektronika? Di RPL kamu bisa menggabungkan software dan hardware!",
      },
    ],
    orbs: [
      { id: "ai_orb_1", x: 560, y: 740, color: "#C084FC", xp: 15 },
      { id: "ai_orb_2", x: 1040, y: 740, color: "#F472B6", xp: 15 },
      { id: "ai_orb_3", x: 560, y: 360, color: "#A855F7", xp: 20 },
      { id: "ai_orb_4", x: 1040, y: 360, color: "#38BDF8", xp: 20 },
    ],
  },

  "interior-web-app": {
    id: "interior-web-app",
    name: "Dalam Studio Web & App Builder",
    subtitle: "Ikuti 3 Stage cara membangun website & aplikasi HP!",
    theme: "interior",
    divisionId: "web-app",
    width: 1100,
    height: 760,
    bgPrimary: "#0F1C34",
    bgGrid: "rgba(59, 130, 246, 0.2)",
    accentHex: "#3B82F6",
    spawnX: 550,
    spawnY: 640,
    portals: [
      {
        id: "exit-web-app",
        label: "Keluar ke Kampus",
        subtitle: "Kembali ke luar gedung Web & App",
        emoji: "🚪",
        x: 550,
        y: 705,
        accentHex: "#60A5FA",
        targetMap: "overworld",
        targetX: 600,
        targetY: 575,
      },
    ],
    stages: [
      {
        id: "web-s1",
        stageNumber: 1,
        title: "Stage 1: Ide & Kerangka Web",
        emoji: "📐",
        x: 240,
        y: 360,
        accentHex: "#60A5FA",
        xp: 20,
        summary:
          "Semua aplikasi besar seperti Instagram atau Shopee dimulai dari ide sederhana dan sketsa kerangka halaman!",
        details: [
          "Menentukan masalah apa yang ingin diselesaikan aplikasi.",
          "Menyusun struktur halaman menggunakan HTML & komponen modern.",
          "Membuat tampilan rapi di HP maupun laptop (Responsive Design).",
        ],
        proTip: "Skill kunci: HTML, CSS, Tailwind, dan kreativitas!",
      },
      {
        id: "web-s2",
        stageNumber: 2,
        title: "Stage 2: Koding Logika & Interaksi",
        emoji: "💻",
        x: 550,
        y: 230,
        accentHex: "#3B82F6",
        xp: 20,
        summary:
          "Di sini tombol menjadi hidup! Saat kamu klik 'Beli' atau 'Kirim Chat', kode JavaScript/TypeScript yang bekerja.",
        details: [
          "Menghubungkan tombol, form, dan animasi supaya responsif.",
          "Mengambil data produk, profil, dan pesan dari server secara realtime.",
          "Menggunakan framework populer seperti React, Next.js, atau Flutter.",
        ],
        proTip: "Satu kode modern sekarang bisa jalan di web, Android, sekaligus iOS!",
      },
      {
        id: "web-s3",
        stageNumber: 3,
        title: "Stage 3: Deploy & Dipakai Dunia!",
        emoji: "🚀",
        x: 860,
        y: 360,
        accentHex: "#38BDF8",
        xp: 20,
        summary:
          "Tahap paling seru: menerbitkan aplikasimu ke internet supaya bisa diakses teman, sekolah, bahkan jutaan orang!",
        details: [
          "Upload aplikasi ke cloud server (Vercel / Play Store).",
          "Memantau kecepatan & kenyamanan pengguna.",
          "Terus menambah fitur baru sesuai masukan user!",
        ],
        proTip: "Siswa RPL kelas 11–12 sudah bisa bikin website portfolio & toko online sendiri!",
      },
    ],
    orbs: [
      { id: "web_in_1", x: 390, y: 470, color: "#60A5FA", xp: 10 },
      { id: "web_in_2", x: 710, y: 470, color: "#38BDF8", xp: 10 },
    ],
  },

  "interior-ui-ux": {
    id: "interior-ui-ux",
    name: "Dalam Galeri UI/UX Designer",
    subtitle: "Ikuti 3 Stage rahasia bikin aplikasi cantik & gampang dipakai!",
    theme: "interior",
    divisionId: "ui-ux",
    width: 1100,
    height: 760,
    bgPrimary: "#2A0F1E",
    bgGrid: "rgba(244, 63, 94, 0.2)",
    accentHex: "#F43F5E",
    spawnX: 550,
    spawnY: 640,
    portals: [
      {
        id: "exit-ui-ux",
        label: "Keluar ke Kampus",
        subtitle: "Kembali ke luar gedung UI/UX",
        emoji: "🚪",
        x: 550,
        y: 705,
        accentHex: "#FB7185",
        targetMap: "overworld",
        targetX: 1800,
        targetY: 475,
      },
    ],
    stages: [
      {
        id: "uiux-s1",
        stageNumber: 1,
        title: "Stage 1: Riset & Wireframe",
        emoji: "✏️",
        x: 240,
        y: 360,
        accentHex: "#FDA4AF",
        xp: 20,
        summary:
          "Sebelum mewarnai, desainer UI/UX memahami kebiasaan pengguna dan menggambar sketsa kasar (Wireframe).",
        details: [
          "Memikirkan: 'Kalau anak SMP buka aplikasi ini, bingung nggak ya?'",
          "Mengatur posisi menu agar mudah dijangkau jempol di HP.",
          "Menyusun alur layar dari halaman masuk sampai fitur utama.",
        ],
        proTip: "Desain yang bagus itu bukan cuma keren, tapi juga bikin orang langsung paham!",
      },
      {
        id: "uiux-s2",
        stageNumber: 2,
        title: "Stage 2: Warna, Ikon & Tipografi",
        emoji: "🎨",
        x: 550,
        y: 230,
        accentHex: "#F43F5E",
        xp: 20,
        summary:
          "Saatnya mempercantik aplikasi dengan palet warna harmonis, font yang nyaman dibaca, dan ikon yang ikonik!",
        details: [
          "Memilih kombinasi warna kontras agar teks jelas terbaca.",
          "Merancang komponen tombol, kartu, dan ilustrasi di Figma.",
          "Menjaga gaya visual tetap konsisten di semua halaman.",
        ],
        proTip: "Tools andalan UI/UX Designer: Figma — gratis dan bisa kolaborasi bareng teman!",
      },
      {
        id: "uiux-s3",
        stageNumber: 3,
        title: "Stage 3: Prototipe & Uji Pengguna",
        emoji: "📱",
        x: 860,
        y: 360,
        accentHex: "#FB7185",
        xp: 20,
        summary:
          "Desain dibuat bisa diklik seperti aplikasi sungguhan lalu diuji langsung ke calon pengguna sebelum dikoding!",
        details: [
          "Menambahkan transisi halus antar layar di prototipe.",
          "Melihat apakah pengguna tersenyum atau kebingungan saat mencoba.",
          "Menyerahkan panduan desain rapi ke tim programmer!",
        ],
        proTip: "Suka menggambar tapi tertarik dunia IT? UI/UX adalah jalur paling pas buatmu!",
      },
    ],
    orbs: [
      { id: "uiux_in_1", x: 390, y: 470, color: "#FB7185", xp: 10 },
      { id: "uiux_in_2", x: 710, y: 470, color: "#FDA4AF", xp: 10 },
    ],
  },

  "interior-cloud-db": {
    id: "interior-cloud-db",
    name: "Dalam Vault Database & Cloud",
    subtitle: "Ikuti 3 Stage cara menyimpan jutaan data secara online!",
    theme: "interior",
    divisionId: "cloud-db",
    width: 1100,
    height: 760,
    bgPrimary: "#06211A",
    bgGrid: "rgba(16, 185, 129, 0.2)",
    accentHex: "#10B981",
    spawnX: 550,
    spawnY: 640,
    portals: [
      {
        id: "exit-cloud-db",
        label: "Keluar ke Kampus",
        subtitle: "Kembali ke luar gedung Cloud & DB",
        emoji: "🚪",
        x: 550,
        y: 705,
        accentHex: "#34D399",
        targetMap: "overworld",
        targetX: 3000,
        targetY: 575,
      },
    ],
    stages: [
      {
        id: "cloud-s1",
        stageNumber: 1,
        title: "Stage 1: Merancang Tabel Database",
        emoji: "🗄️",
        x: 240,
        y: 360,
        accentHex: "#6EE7B7",
        xp: 20,
        summary:
          "Database itu seperti lemari arsip super rapi yang menyimpan akun, skor game, dan daftar teman tanpa pernah tertukar!",
        details: [
          "Setiap jenis data disimpan dalam tabel rapi (misal: tabel `visitors`).",
          "Menggunakan bahasa SQL untuk mencari data dalam 0,001 detik.",
          "Menjamin tidak ada data ganda atau hilang.",
        ],
        proTip: "Namamu, asal SMP, dan progres VIP-mu di game ini tersimpan aman di database PostgreSQL!",
      },
      {
        id: "cloud-s2",
        stageNumber: 2,
        title: "Stage 2: Sinkronisasi Realtime",
        emoji: "📡",
        x: 550,
        y: 230,
        accentHex: "#10B981",
        xp: 20,
        summary:
          "Kenapa saat kamu jalan di HP, avatarmu langsung ikut bergerak di layar TV? Itu keajaiban Realtime Server!",
        details: [
          "Server membuka jalur koneksi langsung (WebSocket) ke semua pemain.",
          "Setiap posisi, chat, dan aksi dikirim seketika ke pemain lain.",
          "Bisa menangani ratusan hingga jutaan pemain bersamaan!",
        ],
        proTip: "Teknologi ini juga dipakai di WhatsApp, Discord, dan game multiplayer!",
      },
      {
        id: "cloud-s3",
        stageNumber: 3,
        title: "Stage 3: Backup & Server 24 Jam",
        emoji: "☁️",
        x: 860,
        y: 360,
        accentHex: "#34D399",
        xp: 20,
        summary:
          "Server Cloud menyala 24 jam nonstop di pusat data berpendingin khusus dengan cadangan otomatis!",
        details: [
          "Jika satu server bermasalah, server cadangan langsung mengambil alih.",
          "Otomatis memperbesar kapasitas saat pengunjung pameran sedang ramai.",
          "Semua data dicadangkan berkala agar selalu aman.",
        ],
        proTip: "Profesi Cloud & Backend Engineer termasuk karier IT dengan gaji tertinggi lho!",
      },
    ],
    orbs: [
      { id: "cloud_in_1", x: 390, y: 470, color: "#34D399", xp: 10 },
      { id: "cloud_in_2", x: 710, y: 470, color: "#6EE7B7", xp: 10 },
    ],
  },

  "interior-game-dev": {
    id: "interior-game-dev",
    name: "Dalam Arena Game & Interactive Dev",
    subtitle: "Ikuti 3 Stage di balik pembuatan game seru!",
    theme: "interior",
    divisionId: "game-dev",
    width: 1100,
    height: 760,
    bgPrimary: "#1B1035",
    bgGrid: "rgba(139, 92, 246, 0.22)",
    accentHex: "#8B5CF6",
    spawnX: 550,
    spawnY: 640,
    portals: [
      {
        id: "exit-game-dev",
        label: "Keluar ke Kampus",
        subtitle: "Kembali ke luar gedung Game Dev",
        emoji: "🚪",
        x: 550,
        y: 705,
        accentHex: "#A78BFA",
        targetMap: "overworld",
        targetX: 660,
        targetY: 1935,
      },
    ],
    stages: [
      {
        id: "game-s1",
        stageNumber: 1,
        title: "Stage 1: Dunia, Cerita & Sprite",
        emoji: "👾",
        x: 240,
        y: 360,
        accentHex: "#C4B5FD",
        xp: 20,
        summary:
          "Game dimulai dari imajinasi: karakter seperti apa yang dimainkan, petanya bagaimana, dan misi apa yang seru!",
        details: [
          "Merancang peta, gedung, dan karakter pixel-art atau 3D.",
          "Menambahkan animasi jalan, lompat, dan ekspresi karakter.",
          "Menyusun rahasia (Easter Egg) supaya pemain betah eksplorasi!",
        ],
        proTip: "Hobi main game? Di RPL kamu naik level dari pemain jadi PENCIPTA game!",
      },
      {
        id: "game-s2",
        stageNumber: 2,
        title: "Stage 2: Game Loop & Fisika 60 FPS",
        emoji: "🕹️",
        x: 550,
        y: 230,
        accentHex: "#8B5CF6",
        xp: 20,
        summary:
          "Setiap detik, komputer menggambar ulang layar game sebanyak 60 kali agar gerakan terasa super mulus!",
        details: [
          "Menghitung tabrakan (Collision) supaya karakter tidak tembus tembok atau pohon.",
          "Mengatur kontrol keyboard (WASD), joystick HP, dan fitur Dash.",
          "Menghitung skor, XP, level, dan efek partikel ledakan!",
        ],
        proTip: "Matematika koordinat (X, Y) di sekolah ternyata dipakai langsung untuk menggerakkan karakter game!",
      },
      {
        id: "game-s3",
        stageNumber: 3,
        title: "Stage 3: Efek Suara & Playtesting",
        emoji: "🎵",
        x: 860,
        y: 360,
        accentHex: "#A78BFA",
        xp: 20,
        summary:
          "Suara koin, efek UFO, dan musik bikin game jauh lebih hidup! Lalu game diuji bareng teman supaya makin seru.",
        details: [
          "Menambahkan efek suara (SFX) saat dapat poin atau menang kuis.",
          "Menyeimbangkan tingkat kesulitan agar menantang tapi tetap asyik.",
          "Merilis game ke browser, HP, atau PC!",
        ],
        proTip: "Engine populer yang bisa kamu pelajari: Unity, Godot, hingga HTML5 Canvas!",
      },
    ],
    orbs: [
      { id: "game_in_1", x: 390, y: 470, color: "#A78BFA", xp: 10 },
      { id: "game_in_2", x: 710, y: 470, color: "#C4B5FD", xp: 10 },
    ],
  },

  "interior-qa-sec": {
    id: "interior-qa-sec",
    name: "Dalam Lab QA & Bug Hunter",
    subtitle: "Ikuti 3 Stage cara detektif IT memburu bug & celah keamanan!",
    theme: "interior",
    divisionId: "qa-sec",
    width: 1100,
    height: 760,
    bgPrimary: "#261907",
    bgGrid: "rgba(245, 158, 11, 0.2)",
    accentHex: "#F59E0B",
    spawnX: 550,
    spawnY: 640,
    portals: [
      {
        id: "exit-qa-sec",
        label: "Keluar ke Kampus",
        subtitle: "Kembali ke luar gedung QA & Bug Hunter",
        emoji: "🚪",
        x: 550,
        y: 705,
        accentHex: "#FBBF24",
        targetMap: "overworld",
        targetX: 2940,
        targetY: 1935,
      },
    ],
    stages: [
      {
        id: "qa-s1",
        stageNumber: 1,
        title: "Stage 1: Berburu Bug & Glitch",
        emoji: "🔍",
        x: 240,
        y: 360,
        accentHex: "#FDE047",
        xp: 20,
        summary:
          "QA Engineer mencoba segala cara 'iseng' di aplikasi—klik cepat-cepat, isi huruf aneh, atau cek di HP layar kecil!",
        details: [
          "Menemukan tombol rusak, teks terpotong, atau layar macet sebelum rilis.",
          "Mencatat langkah pasti agar programmer mudah memperbaikinya.",
          "Memastikan aplikasi tetap mulus di Android, iPhone, dan laptop.",
        ],
        proTip: "Punya sifat teliti dan suka sadar hal kecil yang salah? Kamu berbakat jadi QA!",
      },
      {
        id: "qa-s2",
        stageNumber: 2,
        title: "Stage 2: Robot Penguji Otomatis",
        emoji: "🤖",
        x: 550,
        y: 230,
        accentHex: "#F59E0B",
        xp: 20,
        summary:
          "Daripada menguji manual 1000 kali, tim QA menulis script otomatis yang mengecek seluruh fitur dalam hitungan detik!",
        details: [
          "Automated Test memeriksa login, form, dan tombol secara otomatis.",
          "Mengecek kecepatan aplikasi saat dipakai ratusan orang sekaligus.",
          "Menjaga kualitas kode setiap kali ada update fitur baru.",
        ],
        proTip: "Perusahaan teknologi besar selalu mengandalkan QA sebelum merilis update ke jutaan user!",
      },
      {
        id: "qa-s3",
        stageNumber: 3,
        title: "Stage 3: Ethical Hacking & Security",
        emoji: "🔐",
        x: 860,
        y: 360,
        accentHex: "#FBBF24",
        xp: 20,
        summary:
          "Bug Hunter (White-Hat Hacker) mencari celah keamanan secara legal agar data pengguna tidak bisa dibobol orang jahat!",
        details: [
          "Memeriksa apakah filter chat & validasi data sudah aman.",
          "Menutup celah kebocoran data sebelum dimanfaatkan peretas.",
          "Banyak perusahaan memberi hadiah jutaan rupiah (Bug Bounty) bagi penemu bug!",
        ],
        proTip: "Jadilah pahlawan siber yang melindungi pengguna internet!",
      },
    ],
    orbs: [
      { id: "qa_in_1", x: 390, y: 470, color: "#FBBF24", xp: 10 },
      { id: "qa_in_2", x: 710, y: 470, color: "#FDE047", xp: 10 },
    ],
  },
};

export function getMapDimensions(mapId: WorldMapId): {
  width: number;
  height: number;
} {
  if (mapId === "overworld") {
    return { width: 3600, height: 2400 };
  }
  const sub = SUB_WORLDS[mapId];
  return { width: sub.width, height: sub.height };
}

export function getInteriorMapForDivision(divisionId: DivisionId): WorldMapId {
  return `interior-${divisionId}` as WorldMapId;
}

export function findNearbyPortal(
  mapId: WorldMapId,
  x: number,
  y: number
): WorldPortal | null {
  const portals =
    mapId === "overworld" ? OVERWORLD_PORTALS : SUB_WORLDS[mapId].portals;
  let closest: WorldPortal | null = null;
  let bestDist = 92;
  for (const p of portals) {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < bestDist) {
      bestDist = d;
      closest = p;
    }
  }
  return closest;
}

export function findNearbyStage(
  mapId: WorldMapId,
  x: number,
  y: number
): StageStation | null {
  if (mapId === "overworld") return null;
  const stages = SUB_WORLDS[mapId].stages;
  let closest: StageStation | null = null;
  let bestDist = 98;
  for (const s of stages) {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d < bestDist) {
      bestDist = d;
      closest = s;
    }
  }
  return closest;
}

export function moveInSubWorld(
  mapId: Exclude<WorldMapId, "overworld">,
  x: number,
  y: number,
  dx: number,
  dy: number
): { x: number; y: number } {
  const sub = SUB_WORLDS[mapId];
  const pad = 48;
  const nx = Math.max(pad, Math.min(sub.width - pad, x + dx));
  const ny = Math.max(pad + 20, Math.min(sub.height - pad, y + dy));
  return { x: nx, y: ny };
}
