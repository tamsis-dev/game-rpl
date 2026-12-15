"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Gamepad2,
  Loader2,
  Rocket,
  Shuffle,
  Sparkles,
  Users,
} from "lucide-react";
import { AvatarId, Visitor } from "@/types/visitor";
import { RECOMMENDED_SCHOOLS } from "@/data/schools";
import {
  isValidWhatsApp,
  normalizeWhatsApp,
  validateNickname,
  validateSchoolName,
} from "@/lib/validators";
import {
  isSupabaseConfigured,
  normalizeVisitorRow,
  supabase,
} from "@/lib/supabase";
import { AVATAR_OPTIONS, AvatarArt } from "@/components/AvatarArt";
import { RpgWorldCanvas } from "@/components/RpgWorldCanvas";

const STORAGE_KEY = "rpl_visitor_id";

export default function JoinPage() {
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [initializing, setInitializing] = useState(true);

  const [name, setName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [avatarId, setAvatarId] = useState<AvatarId>("char_1");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const nameCheck = useMemo(() => validateNickname(name), [name]);
  const schoolCheck = useMemo(
    () => validateSchoolName(schoolName),
    [schoolName]
  );
  const waNormalized = useMemo(() => normalizeWhatsApp(whatsapp), [whatsapp]);
  const waValid = useMemo(() => isValidWhatsApp(whatsapp), [whatsapp]);
  const isFormValid = nameCheck.valid && schoolCheck.valid && waValid;

  useEffect(() => {
    async function restoreSession() {
      if (!isSupabaseConfigured) {
        setInitializing(false);
        return;
      }
      try {
        const savedId = window.localStorage.getItem(STORAGE_KEY);
        if (!savedId) {
          setInitializing(false);
          return;
        }
        const { data, error } = await supabase
          .from("visitors")
          .select("*")
          .eq("id", savedId)
          .maybeSingle();

        if (!error && data) {
          setVisitor(normalizeVisitorRow(data));
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        // Ignore storage/network errors during restore
      } finally {
        setInitializing(false);
      }
    }
    restoreSession();
  }, []);

  const handleRandomAvatar = () => {
    const others = AVATAR_OPTIONS.filter((opt) => opt.id !== avatarId);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) setAvatarId(pick.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;

    if (!isSupabaseConfigured) {
      setFormError(
        "Supabase belum dikonfigurasi. Lengkapi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
      );
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const cleanedName = name.trim();
      const cleanedSchool = schoolName.trim();
      const normalizedWa = normalizeWhatsApp(whatsapp);

      const { data: existing, error: fetchError } = await supabase
        .from("visitors")
        .select("*")
        .eq("whatsapp", normalizedWa)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const nowIso = new Date().toISOString();
        const { data: updated, error: updateError } = await supabase
          .from("visitors")
          .update({
            last_action: "spawn",
            action_updated_at: nowIso,
          })
          .eq("id", existing.id)
          .select("*")
          .single();

        if (updateError) throw updateError;
        const restored = normalizeVisitorRow(updated);
        window.localStorage.setItem(STORAGE_KEY, restored.id);
        setVisitor(restored);
        return;
      }

      const { data: inserted, error: insertError } = await supabase
        .from("visitors")
        .insert({
          name: cleanedName,
          school_name: cleanedSchool,
          whatsapp: normalizedWa,
          avatar_id: avatarId,
          current_zone: "lobby",
          visited_zones: [],
          last_action: "spawn",
          action_updated_at: new Date().toISOString(),
        })
        .select("*")
        .single();

      if (insertError) {
        if (insertError.code === "23505") {
          const { data: retryData } = await supabase
            .from("visitors")
            .select("*")
            .eq("whatsapp", normalizedWa)
            .single();
          if (retryData) {
            const restored = normalizeVisitorRow(retryData);
            window.localStorage.setItem(STORAGE_KEY, restored.id);
            setVisitor(restored);
            return;
          }
        }
        throw insertError;
      }

      const created = normalizeVisitorRow(inserted);
      window.localStorage.setItem(STORAGE_KEY, created.id);
      setVisitor(created);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" &&
              err !== null &&
              "message" in err &&
              typeof (err as { message?: unknown }).message === "string"
            ? (err as { message: string }).message
            : "Gagal terhubung ke server. Coba lagi sebentar.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setVisitor(null);
    setFormError(null);
  };

  if (initializing) {
    return (
      <main className="bg-neon-grid flex min-h-[100dvh] items-center justify-center px-4 text-white">
        <div className="neon-panel neon-glow-cyan flex flex-col items-center gap-3 rounded-3xl border border-cyan-400/40 px-8 py-6">
          <Loader2 className="h-9 w-9 animate-spin text-cyan-400" />
          <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-cyan-200">
            Menghubungkan ke Server RPG RPL...
          </p>
        </div>
      </main>
    );
  }

  if (visitor) {
    return (
      <RpgWorldCanvas
        visitor={visitor}
        onVisitorChange={setVisitor}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <main className="bg-neon-grid min-h-[100dvh] pb-12 text-white">
      {/* Top Neon Gaming Navbar */}
      <header className="sticky top-0 z-30 border-b border-cyan-500/25 bg-[#050816]/85 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="neon-glow-cyan flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/70 bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 font-mono text-xs font-black text-white">
              RPL
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-white via-cyan-200 to-violet-200 bg-clip-text text-sm font-black leading-none tracking-tight text-transparent">
                RPL TECH WORLD
              </h1>
              <p className="mt-0.5 font-mono text-[10px] font-bold text-cyan-300/90">
                OPEN-WORLD NEON RPG SERVER
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-extrabold text-emerald-300 shadow-sm shadow-emerald-500/20">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <Users className="h-3 w-3" />
            LIVE SERVER
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-3.5 sm:px-4 pt-4">
        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-400/70 bg-amber-950/75 p-3.5 text-xs text-amber-100 shadow-lg">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-bold">Supabase belum dikonfigurasi</p>
              <p className="mt-0.5 text-amber-200/90">
                Lengkapi <code className="font-mono">.env.local</code> dengan
                URL &amp; Anon Key proyek Supabase.
              </p>
            </div>
          </div>
        )}

        {/* Main Neon RPG Card Container */}
        <section className="neon-panel overflow-hidden rounded-3xl border-2 border-cyan-400/35 shadow-2xl shadow-cyan-950/50">
          {/* Generated 16-bit Pixel-Art Campus Banner with Neon Vignette */}
          <div className="relative h-48 sm:h-56 w-full overflow-hidden border-b border-cyan-400/30 bg-slate-950">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/rpl-world-banner.jpg"
              alt="RPL Tech World — Open World RPG Campus"
              className="h-full w-full object-cover brightness-95 saturate-125"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080e22] via-[#080e22]/45 to-violet-950/20" />

            <div className="absolute left-3.5 top-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/50 bg-[#050816]/80 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-300 backdrop-blur-md">
              <Gamepad2 className="h-3.5 w-3.5 text-fuchsia-400" />
              STAND PAMERAN JURUSAN RPL
            </div>

            <div className="absolute bottom-3 left-3.5 right-3.5">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                Buat Avatar &amp; Rebut{" "}
                <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 bg-clip-text text-transparent">
                  Doorprize RPL!
                </span>
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-200">
                Main bareng di 1 dunia RPG: jelajahi 5 gedung IT, 2 portal
                dimensi, &amp; lomba Fast Typing!
              </p>

              {/* Quick Feature Highlight Pills */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-200 backdrop-blur-sm">
                  🎁 Doorprize Ketik Cepat
                </span>
                <span className="rounded-lg border border-cyan-400/40 bg-cyan-500/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-200 backdrop-blur-sm">
                  🌀 2 Portal Dunia IT
                </span>
                <span className="rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-extrabold text-fuchsia-200 backdrop-blur-sm">
                  🛸 Awas UFO AFK!
                </span>
              </div>
            </div>
          </div>

          {/* Registration Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 p-4 sm:p-5"
            noValidate
          >
            {/* Input 1: Nama Panggilan */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="nickname"
                  className="text-xs font-extrabold uppercase tracking-wider text-cyan-200"
                >
                  Nama Panggilan <span className="text-rose-400">*</span>
                </label>
                <span className="font-mono text-[11px] font-bold text-slate-400">
                  {name.trim().length}/15
                </span>
              </div>
              <input
                id="nickname"
                type="text"
                maxLength={15}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Rafa, Aulia, Dimas"
                autoComplete="given-name"
                className="h-12 w-full rounded-xl border-2 border-slate-700/90 bg-[#050816]/90 px-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_16px_rgba(34,211,238,0.28)]"
              />
              {name.length > 0 && !nameCheck.valid && (
                <p className="mt-1 text-xs font-semibold text-rose-400">
                  {nameCheck.error}
                </p>
              )}
            </div>

            {/* Input 2: Asal SMP */}
            <div>
              <label
                htmlFor="schoolName"
                className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-cyan-200"
              >
                Asal SMP <span className="text-rose-400">*</span>
              </label>
              <input
                id="schoolName"
                type="text"
                list="smp-list"
                maxLength={60}
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Ketik atau pilih asal SMP kamu"
                className="h-12 w-full rounded-xl border-2 border-slate-700/90 bg-[#050816]/90 px-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_16px_rgba(34,211,238,0.28)]"
              />
              <datalist id="smp-list">
                {RECOMMENDED_SCHOOLS.map((school) => (
                  <option key={school} value={school} />
                ))}
              </datalist>
              {schoolName.length > 0 && !schoolCheck.valid && (
                <p className="mt-1 text-xs font-semibold text-rose-400">
                  {schoolCheck.error}
                </p>
              )}
            </div>

            {/* Input 3: Nomor WhatsApp */}
            <div>
              <label
                htmlFor="whatsapp"
                className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-cyan-200"
              >
                Nomor WhatsApp Aktif <span className="text-rose-400">*</span>
              </label>
              <input
                id="whatsapp"
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="08xxxxxxxxxx"
                autoComplete="tel"
                className="h-12 w-full rounded-xl border-2 border-slate-700/90 bg-[#050816]/90 px-3.5 font-mono text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_16px_rgba(34,211,238,0.28)]"
              />
              {whatsapp.length > 0 && !waValid ? (
                <p className="mt-1 text-xs font-semibold text-rose-400">
                  Gunakan format nomor HP Indonesia (08xxxxxxxxxx, 10–13 digit).
                </p>
              ) : whatsapp.length > 0 && waValid ? (
                <p className="mt-1 font-mono text-xs font-bold text-emerald-400">
                  ✓ Nomor valid ({waNormalized})
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">
                  Untuk ID Visitor Pass, simpan progres VIP, &amp; konfirmasi
                  pemenang Doorprize.
                </p>
              )}
            </div>

            {/* Avatar Picker 4x2 with Neon Glow Selection */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  Pilih Karakter RPG
                </span>
                <button
                  type="button"
                  onClick={handleRandomAvatar}
                  className="inline-flex items-center gap-1 rounded-xl border border-violet-400/50 bg-violet-500/20 px-2.5 py-1 text-xs font-extrabold text-violet-200 transition hover:bg-violet-500/35 active:scale-95"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Acak
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                {AVATAR_OPTIONS.map((opt) => {
                  const selected = avatarId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAvatarId(opt.id)}
                      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 p-2 transition duration-200 active:scale-95 ${
                        selected
                          ? "border-cyan-300 ring-2 ring-cyan-400/50 scale-[1.05] shadow-[0_0_18px_rgba(34,211,238,0.45)]"
                          : "border-white/15 opacity-80 hover:opacity-100 hover:border-cyan-400/60"
                      }`}
                      style={{ backgroundColor: opt.bg }}
                      aria-pressed={selected}
                      title={opt.label}
                    >
                      {selected && (
                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-[9px] font-black text-slate-950 shadow">
                          ✓
                        </span>
                      )}
                      <AvatarArt avatarId={opt.id} size={42} />
                      <span className="mt-1 w-full truncate text-center text-[10px] font-black text-slate-900">
                        {opt.label.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <div className="rounded-xl border-2 border-rose-500 bg-rose-950/75 p-3 text-xs font-bold text-rose-200">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={!isFormValid || submitting}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-cyan-300/80 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 py-3.5 text-base font-black tracking-wide text-white shadow-[0_0_24px_rgba(56,189,248,0.45)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-slate-700 disabled:from-slate-800 disabled:via-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:shadow-none"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Menghubungkan ke Server...
                </>
              ) : (
                <>
                  <Rocket className="h-5 w-5" />
                  GAS MASUK DUNIA RPG RPL!
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
