"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Flame,
  Keyboard,
  RotateCcw,
  Timer,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { Visitor } from "@/types/visitor";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  shuffleTypingPrompts,
  TypingPrompt,
} from "@/data/typingPrompts";
import {
  playCoinSound,
  playInteractSound,
  playVipFanfare,
  playWrongSound,
} from "@/game/soundFx";

export interface TypingScoreRow {
  id: string;
  visitor_id: string;
  visitor_name: string;
  school_name: string;
  wpm: number;
  accuracy: number;
  words_completed: number;
  score: number;
  created_at: string;
}

interface FastTypingModalProps {
  open: boolean;
  visitor: Visitor;
  onClose: () => void;
  onComplete: (result: {
    wpm: number;
    accuracy: number;
    wordsCompleted: number;
    score: number;
  }) => void;
}

const ROUND_DURATION_SEC = 30;

export function FastTypingModal({
  open,
  visitor,
  onClose,
  onComplete,
}: FastTypingModalProps) {
  const [phase, setPhase] = useState<"ready" | "playing" | "finished">("ready");
  const [prompts, setPrompts] = useState<TypingPrompt[]>(() =>
    shuffleTypingPrompts()
  );
  const [promptIndex, setPromptIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_SEC);

  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [streak, setStreak] = useState(0);

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "fallback">(
    "idle"
  );
  const [finalResult, setFinalResult] = useState<{
    wpm: number;
    accuracy: number;
    wordsCompleted: number;
    score: number;
  } | null>(null);
  const [leaderboard, setLeaderboard] = useState<TypingScoreRow[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const finishedOnceRef = useRef(false);
  const startTimeRef = useRef<number>(0);
  const endTimeRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Refs to read latest stats when timer reaches 0
  const statsRef = useRef({
    wordsCompleted: 0,
    correctChars: 0,
    totalKeystrokes: 0,
  });
  statsRef.current = { wordsCompleted, correctChars, totalKeystrokes };

  const fetchLeaderboard = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoadingBoard(true);
    const { data, error } = await supabase
      .from("typing_scores")
      .select(
        "id, visitor_id, visitor_name, school_name, wpm, accuracy, words_completed, score, created_at"
      )
      .order("score", { ascending: false })
      .order("wpm", { ascending: false })
      .limit(10);

    if (!error && data) {
      setLeaderboard(data as TypingScoreRow[]);
    }
    setLoadingBoard(false);
  }, []);

  useEffect(() => {
    if (open) {
      setPhase("ready");
      setPrompts(shuffleTypingPrompts());
      setPromptIndex(0);
      setTyped("");
      setTimeLeft(ROUND_DURATION_SEC);
      setWordsCompleted(0);
      setCorrectChars(0);
      setTotalKeystrokes(0);
      setStreak(0);
      setFinalResult(null);
      setSaveStatus("idle");
      finishedOnceRef.current = false;
      fetchLeaderboard();
    }
  }, [open, fetchLeaderboard]);

  const startRound = () => {
    playInteractSound();
    const now = Date.now();
    startTimeRef.current = now;
    endTimeRef.current = now + ROUND_DURATION_SEC * 1000;
    setPrompts(shuffleTypingPrompts());
    setPromptIndex(0);
    setTyped("");
    setTimeLeft(ROUND_DURATION_SEC);
    setWordsCompleted(0);
    setCorrectChars(0);
    setTotalKeystrokes(0);
    setStreak(0);
    setFinalResult(null);
    setSaveStatus("idle");
    finishedOnceRef.current = false;
    setPhase("playing");
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const finishRound = useCallback(async () => {
    if (finishedOnceRef.current) return;
    finishedOnceRef.current = true;
    setPhase("finished");
    setTimeLeft(0);
    playVipFanfare();

    const { wordsCompleted: wc, correctChars: cc, totalKeystrokes: tk } =
      statsRef.current;
    const elapsedSec = Math.max(
      1,
      Math.min(
        ROUND_DURATION_SEC,
        Math.round((Date.now() - startTimeRef.current) / 1000)
      )
    );
    const wpm = Math.round(cc / 5 / (elapsedSec / 60));
    const accuracy = tk > 0 ? Math.min(100, Math.round((cc / tk) * 100)) : 100;
    const score = Math.round(wpm * 4 + wc * 25 + accuracy * 0.5);

    const result = { wpm, accuracy, wordsCompleted: wc, score };
    setFinalResult(result);
    onCompleteRef.current(result);

    if (!isSupabaseConfigured) return;

    setSaving(true);
    try {
      const { error } = await supabase.from("typing_scores").insert({
        visitor_id: visitor.id,
        visitor_name: visitor.name,
        school_name: visitor.school_name,
        wpm,
        accuracy,
        words_completed: wc,
        score,
      });

      // Also update visitor's last_action in visitors table
      await supabase
        .from("visitors")
        .update({
          last_action: `typing:${wpm}wpm`,
          action_updated_at: new Date().toISOString(),
        })
        .eq("id", visitor.id);

      if (error) {
        setSaveStatus("fallback");
      } else {
        setSaveStatus("saved");
        await fetchLeaderboard();
      }
    } finally {
      setSaving(false);
    }
  }, [fetchLeaderboard, visitor.id, visitor.name, visitor.school_name]);

  const finishRoundRef = useRef(finishRound);
  finishRoundRef.current = finishRound;

  // Wall-clock Countdown Timer (immune to parent re-renders!)
  useEffect(() => {
    if (!open || phase !== "playing") return;
    const id = setInterval(() => {
      const remainingMs = endTimeRef.current - Date.now();
      const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft(remainingSec);
      if (remainingMs <= 0) {
        clearInterval(id);
        finishRoundRef.current();
      }
    }, 200);
    return () => clearInterval(id);
  }, [open, phase]);

  if (!open) return null;

  const currentPrompt = prompts[promptIndex % prompts.length];
  const targetText = currentPrompt.text;

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase !== "playing") return;
    const nextVal = e.target.value.toLowerCase();

    if (nextVal.length > typed.length) {
      const addedChar = nextVal[nextVal.length - 1];
      const expectedChar = targetText[nextVal.length - 1];
      setTotalKeystrokes((k) => k + 1);
      if (addedChar === expectedChar) {
        setCorrectChars((c) => c + 1);
      } else {
        playWrongSound();
        setStreak(0);
      }
    }

    // Completed the prompt!
    if (nextVal === targetText) {
      playCoinSound();
      setWordsCompleted((w) => w + 1);
      setStreak((s) => s + 1);
      setTyped("");
      setPromptIndex((idx) => (idx + 1) % prompts.length);
      return;
    }

    setTyped(nextVal);
  };

  const elapsedSec = Math.max(1, ROUND_DURATION_SEC - timeLeft);
  const liveWpm = Math.round(correctChars / 5 / (elapsedSec / 60));
  const liveAcc =
    totalKeystrokes > 0
      ? Math.min(100, Math.round((correctChars / totalKeystrokes) * 100))
      : 100;
  const finalScore = Math.round(
    liveWpm * 4 + wordsCompleted * 25 + liveAcc * 0.5
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/85 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="neon-panel neon-glow-cyan max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl border-2 border-cyan-400/80 p-4 sm:p-5 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/60 bg-cyan-500/20 text-cyan-300">
              <Keyboard className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                🎁 ACUAN DOORPRIZE • FAST TYPING RPL
              </span>
              <h2 className="text-lg font-extrabold leading-tight">
                Lomba Ketik Cepat Anak RPL
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ================= READY SCREEN ================= */}
        {phase === "ready" && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-b from-amber-950/35 to-slate-900/90 p-4 text-sm text-slate-200">
              <p className="font-bold text-amber-200">
                🎁 Raih Skor Tertinggi untuk Memenangkan Doorprize Stand RPL!
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                <li>• Waktu: <strong>30 detik</strong> — istilah &amp; kode RPL diacak setiap ronde!</li>
                <li>• <strong>Top 3 Leaderboard</strong> menjadi acuan resmi panitia untuk pemberian <strong>Doorprize</strong>!</li>
                <li>• Skor, WPM, dan Akurasi otomatis tersimpan ke database &amp; dapat bonus <strong>XP</strong>!</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={startRound}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-cyan-300 bg-cyan-500 text-sm font-black text-slate-950 shadow-lg transition hover:bg-cyan-400 active:scale-95"
            >
              <Zap className="h-5 w-5 fill-slate-950" />
              MULAI KETIK CEPAT (30 DETIK)!
            </button>

            {/* Preview Leaderboard */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-300">
                <Trophy className="h-4 w-4" />
                Top 10 Fast Typing RPL
              </div>
              {loadingBoard ? (
                <p className="text-xs text-slate-400">Memuat papan skor...</p>
              ) : leaderboard.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Belum ada rekor. Jadilah juara #1 pertama hari ini!
                </p>
              ) : (
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1 text-xs">
                  {leaderboard.map((row, idx) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between rounded-xl bg-slate-950/70 px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono font-black ${
                            idx === 0
                              ? "text-amber-300"
                              : idx === 1
                                ? "text-slate-200"
                                : idx === 2
                                  ? "text-orange-400"
                                  : "text-slate-500"
                          }`}
                        >
                          {idx === 0
                            ? "🥇"
                            : idx === 1
                              ? "🥈"
                              : idx === 2
                                ? "🥉"
                                : `#${idx + 1}`}
                        </span>
                        <span className="truncate font-bold text-white">
                          {row.visitor_name}
                        </span>
                        <span className="hidden sm:inline truncate text-[10px] text-slate-400">
                          • {row.school_name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                        <span className="font-bold text-cyan-300">
                          {row.wpm} WPM
                        </span>
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-extrabold text-amber-300">
                          {row.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= PLAYING SCREEN ================= */}
        {phase === "playing" && (
          <div className="mt-4 space-y-4">
            {/* Live Stats Row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-slate-400">
                  <Timer className="h-3.5 w-3.5 text-rose-400" />
                  Waktu
                </div>
                <p
                  className={`mt-0.5 font-mono text-xl font-black ${
                    timeLeft <= 8 ? "text-rose-400 animate-pulse" : "text-white"
                  }`}
                >
                  {timeLeft}s
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Kecepatan
                </p>
                <p className="mt-0.5 font-mono text-xl font-black text-cyan-300">
                  {liveWpm} <span className="text-xs">WPM</span>
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Selesai
                </p>
                <p className="mt-0.5 font-mono text-xl font-black text-emerald-300">
                  {wordsCompleted}
                </p>
              </div>
            </div>

            {/* Target Word Display */}
            <div className="rounded-2xl border-2 border-cyan-500/40 bg-slate-900/95 p-4 text-center">
              <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
                <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 text-cyan-300">
                  Topik: {currentPrompt.category}
                </span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 text-orange-300">
                    <Flame className="h-3.5 w-3.5" />
                    Combo x{streak}!
                  </span>
                )}
              </div>

              <div className="my-2 select-none font-mono text-2xl sm:text-3xl font-black tracking-wide break-words">
                {targetText.split("").map((ch, idx) => {
                  let cls = "text-slate-500";
                  if (idx < typed.length) {
                    cls =
                      typed[idx] === ch
                        ? "text-emerald-400"
                        : "bg-rose-500/35 text-rose-300 rounded";
                  } else if (idx === typed.length) {
                    cls = "text-white underline decoration-cyan-400 decoration-2";
                  }
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Typing Input Box (16px font to prevent mobile auto-zoom) */}
            <input
              ref={inputRef}
              type="text"
              value={typed}
              onChange={handleTypingChange}
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Ketik kata di atas..."
              className="h-12 w-full rounded-2xl border-2 border-cyan-400 bg-slate-900 px-4 font-mono text-base font-bold text-white placeholder:text-slate-500 outline-none focus:ring-4 focus:ring-cyan-500/25"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Akurasi sementara: <strong className="text-emerald-300">{liveAcc}%</strong></span>
              <button
                type="button"
                onClick={() => finishRound()}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-bold text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Selesai &amp; Lihat Hasil →
              </button>
            </div>
          </div>
        )}

        {/* ================= FINISHED SCREEN ================= */}
        {phase === "finished" && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-amber-950/60 to-slate-900 p-4 text-center">
              <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-amber-300">
                ★ WAKTU HABIS! SKOR KAMU ★
              </p>
              <p className="mt-1 font-mono text-4xl font-black text-white">
                {finalResult?.score ?? finalScore}{" "}
                <span className="text-base font-bold text-amber-300">POIN</span>
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Kecepatan</p>
                  <p className="font-mono text-base font-black text-cyan-300">
                    {finalResult?.wpm ?? liveWpm} WPM
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Akurasi</p>
                  <p className="font-mono text-base font-black text-emerald-300">
                    {finalResult?.accuracy ?? liveAcc}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Frasa</p>
                  <p className="font-mono text-base font-black text-amber-300">
                    {finalResult?.wordsCompleted ?? wordsCompleted}
                  </p>
                </div>
              </div>

              <div className="mt-3 text-[11px] font-bold">
                {saving ? (
                  <span className="text-sky-300">Menyimpan ke database...</span>
                ) : saveStatus === "saved" ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Skor tersimpan ke database &amp; Leaderboard!
                  </span>
                ) : saveStatus === "fallback" ? (
                  <span className="text-amber-300">
                    Skor dicatat di profil! (Jalankan SQL tabel{" "}
                    <code>typing_scores</code> di Supabase untuk Leaderboard
                    global)
                  </span>
                ) : null}
              </div>
            </div>

            {/* Live Updated Leaderboard */}
            {leaderboard.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-300">
                  <Trophy className="h-4 w-4" />
                  Leaderboard Fast Typing RPL
                </div>
                <div className="max-h-36 space-y-1 overflow-y-auto pr-1 text-xs">
                  {leaderboard.map((row, idx) => (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 ${
                        row.visitor_id === visitor.id
                          ? "border border-cyan-400/50 bg-cyan-950/50"
                          : "bg-slate-950/70"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-black text-amber-300">
                          #{idx + 1}
                        </span>
                        <span className="truncate font-bold text-white">
                          {row.visitor_name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                        <span className="text-cyan-300">{row.wpm} WPM</span>
                        <span className="font-extrabold text-amber-300">
                          {row.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={startRound}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-cyan-300 bg-cyan-500 text-xs font-black text-slate-950 hover:bg-cyan-400 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                Main Lagi
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl bg-white/10 text-xs font-extrabold text-white hover:bg-white/15"
              >
                Kembali ke Peta
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
