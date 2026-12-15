"use client";

import React from "react";
import { AvatarId } from "@/types/visitor";

export const AVATAR_OPTIONS: { id: AvatarId; label: string; bg: string }[] = [
  { id: "char_1", label: "Coder Biru", bg: "#DBEAFE" },
  { id: "char_2", label: "Gamer Ungu", bg: "#EDE9FE" },
  { id: "char_3", label: "Desainer Koral", bg: "#FFE4E6" },
  { id: "char_4", label: "Hacker Hijau", bg: "#D1FAE5" },
  { id: "char_5", label: "Detektif Emas", bg: "#FEF3C7" },
  { id: "char_6", label: "Cyber Cyan", bg: "#CFFAFE" },
  { id: "char_7", label: "Robot Retro", bg: "#E2E8F0" },
  { id: "char_8", label: "Kucing RPL", bg: "#FFEDD5" },
];

interface AvatarArtProps {
  avatarId: AvatarId | string;
  size?: number;
  className?: string;
}

export function AvatarArt({
  avatarId,
  size = 48,
  className = "",
}: AvatarArtProps) {
  switch (avatarId) {
    case "char_1":
      // Coder Biru: spiky dark hair, blue hoodie, square glasses
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Coder Biru"
        >
          {/* Body / Hoodie */}
          <rect x="11" y="30" width="26" height="15" rx="6" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
          <rect x="19" y="32" width="10" height="12" rx="2" fill="#60A5FA" />
          {/* Head */}
          <rect x="13" y="11" width="22" height="21" rx="7" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
          {/* Hair */}
          <path d="M12 18C12 11 16 7 24 7C32 7 36 11 36 18V16L32 13L28 15L23 12L17 15L12 18Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          {/* Glasses */}
          <rect x="15" y="19" width="7" height="5" rx="1.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="26" y="19" width="7" height="5" rx="1.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="22" y1="21.5" x2="26" y2="21.5" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="18.5" cy="21.5" r="1.4" fill="#0F172A" />
          <circle cx="29.5" cy="21.5" r="1.4" fill="#0F172A" />
          {/* Smile */}
          <path d="M21 27.5C22.5 29 25.5 29 27 27.5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "char_2":
      // Gamer Ungu: purple headset, dark violet jacket, confident grin
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Gamer Ungu"
        >
          {/* Headset band */}
          <path d="M10 22C10 12 16 7 24 7C32 7 38 12 38 22" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" />
          {/* Body */}
          <rect x="11" y="30" width="26" height="15" rx="6" fill="#7C3AED" stroke="#0F172A" strokeWidth="2" />
          <rect x="20" y="34" width="8" height="6" rx="2" fill="#C4B5FD" stroke="#0F172A" strokeWidth="1.5" />
          {/* Head */}
          <rect x="13" y="12" width="22" height="20" rx="7" fill="#FED7AA" stroke="#0F172A" strokeWidth="2" />
          {/* Hair */}
          <path d="M13 18C13 12 18 10 24 10C30 10 35 12 35 18C31 15 27 14 23 15C19 16 16 16 13 18Z" fill="#4C1D95" />
          {/* Ear cups */}
          <rect x="8" y="18" width="5" height="9" rx="2.5" fill="#A78BFA" stroke="#0F172A" strokeWidth="2" />
          <rect x="35" y="18" width="5" height="9" rx="2.5" fill="#A78BFA" stroke="#0F172A" strokeWidth="2" />
          {/* Eyes */}
          <rect x="17.5" y="20" width="3" height="4" rx="1.5" fill="#0F172A" />
          <rect x="27.5" y="20" width="3" height="4" rx="1.5" fill="#0F172A" />
          {/* Grin */}
          <path d="M20 27H28C27.5 29.5 20.5 29.5 20 27Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );

    case "char_3":
      // Desainer Koral: beret hat, rose sweater, rosy cheeks
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Desainer Koral"
        >
          {/* Body */}
          <rect x="11" y="31" width="26" height="14" rx="6" fill="#F43F5E" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="38" r="3" fill="#FECDD3" />
          {/* Hair back */}
          <rect x="11" y="15" width="26" height="18" rx="8" fill="#881337" stroke="#0F172A" strokeWidth="2" />
          {/* Head */}
          <rect x="14" y="13" width="20" height="19" rx="7" fill="#FFE4C4" stroke="#0F172A" strokeWidth="2" />
          {/* Beret */}
          <ellipse cx="24" cy="11" rx="12" ry="5" fill="#FB7185" stroke="#0F172A" strokeWidth="2" />
          <rect x="23" y="5" width="2.5" height="3" rx="1" fill="#0F172A" />
          {/* Eyes */}
          <circle cx="19.5" cy="22" r="1.8" fill="#0F172A" />
          <circle cx="28.5" cy="22" r="1.8" fill="#0F172A" />
          {/* Cheeks */}
          <circle cx="16.5" cy="25" r="1.8" fill="#FDA4AF" />
          <circle cx="31.5" cy="25" r="1.8" fill="#FDA4AF" />
          {/* Smile */}
          <path d="M21.5 26.5C23 28 25 28 26.5 26.5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "char_4":
      // Hacker Hijau: emerald hood, visor/shades, cool smirk
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Hacker Hijau"
        >
          {/* Outer Hood */}
          <path d="M9 36C9 28 11 10 24 10C37 10 39 28 39 36V44H9V36Z" fill="#059669" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          {/* Inner Face */}
          <rect x="14" y="15" width="20" height="17" rx="6" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
          {/* Cyber Visor */}
          <rect x="15" y="19" width="18" height="6" rx="2" fill="#0F172A" />
          <rect x="17" y="21" width="6" height="2" rx="1" fill="#34D399" />
          <rect x="25" y="21" width="6" height="2" rx="1" fill="#34D399" />
          {/* Smirk */}
          <path d="M21 28C23 29 26 28.5 27.5 27.2" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          {/* Chest badge */}
          <rect x="19" y="36" width="10" height="4" rx="1.5" fill="#6EE7B7" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      );

    case "char_5":
      // Detektif Emas: amber cap, magnifying badge, alert eyes
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Detektif Emas"
        >
          {/* Body */}
          <rect x="11" y="30" width="26" height="15" rx="6" fill="#D97706" stroke="#0F172A" strokeWidth="2" />
          <path d="M20 31L24 38L28 31" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Head */}
          <rect x="13" y="13" width="22" height="19" rx="7" fill="#FCD34D" stroke="#0F172A" strokeWidth="2" />
          {/* Cap */}
          <path d="M12 16C12 10 17 7 24 7C31 7 36 10 36 16H12Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          <rect x="10" y="14" width="28" height="3.5" rx="1.75" fill="#B45309" stroke="#0F172A" strokeWidth="1.8" />
          {/* Eyes */}
          <circle cx="19" cy="22.5" r="2" fill="#0F172A" />
          <circle cx="29" cy="22.5" r="2" fill="#0F172A" />
          <circle cx="19.6" cy="21.8" r="0.7" fill="#FFFFFF" />
          <circle cx="29.6" cy="21.8" r="0.7" fill="#FFFFFF" />
          {/* Smile */}
          <path d="M21 27.5H27" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "char_6":
      // Cyber Cyan: cyan beanie, round glasses, cheerful look
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Cyber Cyan"
        >
          {/* Body */}
          <rect x="11" y="30" width="26" height="15" rx="6" fill="#0891B2" stroke="#0F172A" strokeWidth="2" />
          <line x1="15" y1="36" x2="33" y2="36" stroke="#67E8F9" strokeWidth="2.5" />
          {/* Head */}
          <rect x="13" y="13" width="22" height="19" rx="7" fill="#FED7AA" stroke="#0F172A" strokeWidth="2" />
          {/* Beanie */}
          <path d="M13 17C13 10 18 7 24 7C30 7 35 10 35 17H13Z" fill="#06B6D4" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="6" r="2.8" fill="#67E8F9" stroke="#0F172A" strokeWidth="1.8" />
          {/* Round glasses */}
          <circle cx="19" cy="22" r="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="29" cy="22" r="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="22.2" y1="22" x2="25.8" y2="22" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="19" cy="22" r="1.2" fill="#0F172A" />
          <circle cx="29" cy="22" r="1.2" fill="#0F172A" />
          {/* Smile */}
          <path d="M21 27.5C22.5 29.2 25.5 29.2 27 27.5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "char_7":
      // Robot Retro: cute blocky pixel bot with antenna & glowing eyes
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Robot Retro"
        >
          {/* Antenna */}
          <line x1="24" y1="6" x2="24" y2="12" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="24" cy="5.5" r="2.5" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.8" />
          {/* Body */}
          <rect x="13" y="31" width="22" height="14" rx="4" fill="#64748B" stroke="#0F172A" strokeWidth="2" />
          <rect x="18" y="35" width="12" height="6" rx="2" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
          {/* Head */}
          <rect x="11" y="11" width="26" height="20" rx="5" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          {/* Screen face */}
          <rect x="14" y="15" width="20" height="12" rx="3" fill="#0F172A" />
          {/* LED Eyes */}
          <rect x="17.5" y="18.5" width="4" height="4" rx="1" fill="#38BDF8" />
          <rect x="26.5" y="18.5" width="4" height="4" rx="1" fill="#38BDF8" />
          {/* LED Mouth */}
          <rect x="21" y="24" width="6" height="1.6" rx="0.8" fill="#34D399" />
        </svg>
      );

    case "char_8":
    default:
      // Kucing RPL: orange tabby mascot with cat ears and teal scarf
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Kucing RPL"
        >
          {/* Body */}
          <rect x="12" y="31" width="24" height="14" rx="6" fill="#FB923C" stroke="#0F172A" strokeWidth="2" />
          {/* Scarf */}
          <rect x="13" y="29" width="22" height="5" rx="2.5" fill="#14B8A6" stroke="#0F172A" strokeWidth="1.8" />
          {/* Cat Ears */}
          <path d="M13 18L14 8L21 14Z" fill="#FB923C" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M35 18L34 8L27 14Z" fill="#FB923C" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          {/* Head */}
          <rect x="12" y="13" width="24" height="18" rx="8" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
          {/* Forehead stripes */}
          <line x1="24" y1="14" x2="24" y2="17" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="19" cy="22" r="2" fill="#0F172A" />
          <circle cx="29" cy="22" r="2" fill="#0F172A" />
          {/* Nose & whiskers */}
          <path d="M22.5 25L24 26.5L25.5 25" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="11" y1="23.5" x2="15" y2="24" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="33" y1="24" x2="37" y2="23.5" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}
