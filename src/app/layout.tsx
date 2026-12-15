import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RPL Tech World — Live Neon RPG Server",
  description:
    "Jelajahi dunia RPG jurusan Rekayasa Perangkat Lunak secara realtime: 5 gedung divisi IT, 2 portal dimensi, Easter Egg rahasia, & lomba Fast Typing berhadiah doorprize!",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050816",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-[#050816] text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
