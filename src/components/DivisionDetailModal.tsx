"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { DivisionInfo } from "@/types/visitor";
import { DIVISION_IMAGES, MentorQuiz } from "@/game/worldData";
import { playSuccessSound, playWrongSound } from "@/game/soundFx";
import { DivisionIcon } from "./DivisionZoneCard";

interface DivisionDetailModalProps {
  division: DivisionInfo | null;
  mentorName?: string;
  mentorGreeting?: string;
  quiz?: MentorQuiz;
  quizAlreadySolved?: boolean;
  onQuizSolved?: (divisionId: DivisionInfo["id"]) => void;
  onClose: () => void;
}

export function DivisionDetailModal({
  division,
  mentorName,
  mentorGreeting,
  quiz,
  quizAlreadySolved = false,
  onQuizSolved,
  onClose,
}: DivisionDetailModalProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [solved, setSolved] = useState<boolean>(quizAlreadySolved);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOption(null);
    setSolved(quizAlreadySolved);
    setWrongMsg(null);
  }, [division?.id, quizAlreadySolved]);

  if (!division) return null;

  const bannerSrc = DIVISION_IMAGES[division.id];

  const handleAnswer = (idx: number) => {
    if (!quiz || solved) return;
    setSelectedOption(idx);
    if (idx === quiz.correctIndex) {
      setSolved(true);
      setWrongMsg(null);
      playSuccessSound();
      onQuizSolved?.(division.id);
    } else {
      playWrongSound();
      setWrongMsg(quiz.wrongHint);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="division-modal-title"
    >
      <div
        className="neon-panel max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl sm:rounded-3xl border-2 text-white shadow-2xl"
        style={{
          borderColor: division.accentHex,
          boxShadow: `0 0 32px ${division.accentHex}44`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pixel-Art Division Hero Banner */}
        <div className="relative h-36 sm:h-42 w-full overflow-hidden border-b-2 border-slate-800 bg-slate-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bannerSrc}
            alt={division.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-slate-950/80 text-white backdrop-blur-sm hover:bg-slate-800"
            aria-label="Tutup penjelasan"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 text-white shadow-lg"
              style={{ backgroundColor: division.accentHex }}
            >
              <DivisionIcon divisionId={division.id} className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <span
                className="inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950"
                style={{ backgroundColor: division.badgeTextHex }}
              >
                Analogi: {division.analogy}
              </span>
              <h3
                id="division-modal-title"
                className="truncate text-lg font-extrabold leading-tight text-white drop-shadow"
              >
                {division.name}
              </h3>
            </div>
          </div>
        </div>

        <div className="space-y-3.5 p-4 sm:p-5">
          {/* RPG Mentor Speech Box */}
          <div
            className="rounded-xl border-2 p-3 text-xs leading-relaxed"
            style={{
              backgroundColor: division.bgRgba,
              borderColor: division.accentHex,
            }}
          >
            <p
              className="font-extrabold uppercase tracking-wide"
              style={{ color: division.badgeTextHex }}
            >
              💬 {mentorName ?? "Mentor RPL"} berkata:
            </p>
            <p className="mt-0.5 font-medium text-slate-100">
              &ldquo;
              {mentorGreeting ??
                `Selamat datang di markas ${division.name}! Kamu mendapatkan Stamp divisi ini!`}
              &rdquo;
            </p>
          </div>

          {/* 3 Compact Info Cards */}
          <div className="space-y-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-300">
                <Briefcase
                  className="h-3.5 w-3.5"
                  style={{ color: division.accentHex }}
                />
                Inti Kerjanya
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                {division.coreWork}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-300">
                  <Lightbulb
                    className="h-3.5 w-3.5"
                    style={{ color: division.accentHex }}
                  />
                  Contoh Karya
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {division.examples}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-300">
                  <Sparkles
                    className="h-3.5 w-3.5"
                    style={{ color: division.accentHex }}
                  />
                  Cocok Kalau...
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {division.bestFor}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Mentor Mini-Quiz (+50 XP) */}
          {quiz && (
            <div className="rounded-2xl border-2 border-amber-400/60 bg-slate-950/90 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-300">
                  <Zap className="h-4 w-4 text-amber-400" />
                  Tantangan Cepat Mentor
                </span>
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-300">
                  {solved ? "✓ SELESAI" : "+50 XP"}
                </span>
              </div>

              <p className="text-xs sm:text-sm font-bold leading-snug text-white">
                {quiz.question}
              </p>

              <div className="mt-2.5 space-y-2">
                {quiz.options.map((opt, idx) => {
                  const isCorrectOpt = idx === quiz.correctIndex;
                  const isPicked = selectedOption === idx;

                  let btnClass =
                    "border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400 hover:bg-slate-800";
                  if (solved && isCorrectOpt) {
                    btnClass =
                      "border-emerald-400 bg-emerald-950/80 text-emerald-200";
                  } else if (isPicked && !isCorrectOpt) {
                    btnClass = "border-rose-500 bg-rose-950/70 text-rose-200";
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={solved}
                      onClick={() => handleAnswer(idx)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition active:scale-[0.99] ${btnClass}`}
                    >
                      <span>{opt}</span>
                      {solved && isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {wrongMsg && !solved && (
                <p className="mt-2 text-xs font-semibold text-amber-300">
                  💡 {wrongMsg}
                </p>
              )}

              {solved && (
                <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/60 p-2.5 text-xs font-semibold text-emerald-200">
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{quiz.correctFeedback}</span>
                </div>
              )}
            </div>
          )}

          {/* Close CTA */}
          <button
            type="button"
            onClick={onClose}
            className="h-12 w-full rounded-2xl border-2 border-white/25 font-black text-sm text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            style={{
              backgroundColor: division.accentHex,
              boxShadow: `0 0 20px ${division.accentHex}55`,
            }}
          >
            {solved
              ? "Mantap! Lanjut Jelajahi Dunia RPL"
              : "Lanjut Jelajahi Dunia RPL"}
          </button>
        </div>
      </div>
    </div>
  );
}
