/**
 * Normalizes an Indonesian mobile/WhatsApp number:
 * - Removes spaces, dashes, parentheses, and other non-digit characters (except leading +)
 * - Converts +628... or 628... or 8... to 08...
 */
export function normalizeWhatsApp(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.startsWith("62")) {
    return "0" + digits.slice(2);
  }
  if (digits.startsWith("8")) {
    return "0" + digits;
  }
  return digits;
}

/**
 * Validates normalized Indonesian WhatsApp number:
 * Must start with 08[1-9] and be 10-13 digits total.
 */
export function isValidWhatsApp(raw: string): boolean {
  const normalized = normalizeWhatsApp(raw);
  return /^08[1-9][0-9]{7,10}$/.test(normalized);
}

export function validateNickname(name: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return { valid: false, error: "Minimal 2 karakter." };
  }
  if (trimmed.length > 15) {
    return { valid: false, error: "Maksimal 15 karakter." };
  }
  return { valid: true };
}

export function validateSchoolName(school: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = school.trim();
  if (trimmed.length < 3) {
    return { valid: false, error: "Isi nama asal SMP (minimal 3 karakter)." };
  }
  if (trimmed.length > 60) {
    return { valid: false, error: "Maksimal 60 karakter." };
  }
  return { valid: true };
}

export function formatVisitorNumber(num: number): string {
  return `#${String(num).padStart(3, "0")}`;
}

/**
 * Computes a deterministic offset (±maxX%, ±maxY%) from a string ID
 * so avatars in the same zone spread out neatly without overlapping.
 */
export function getDeterministicOffset(
  id: string,
  maxX = 6,
  maxY = 5
): { dx: number; dy: number } {
  let hash1 = 2166136261;
  let hash2 = 2166136261;
  for (let i = 0; i < id.length; i++) {
    const c = id.charCodeAt(i);
    hash1 ^= c;
    hash1 = Math.imul(hash1, 16777619);
    hash2 ^= c * (i + 7);
    hash2 = Math.imul(hash2, 16777619);
  }
  const normX = ((hash1 >>> 0) % 1000) / 1000; // 0..1
  const normY = ((hash2 >>> 0) % 1000) / 1000; // 0..1
  return {
    dx: (normX * 2 - 1) * maxX,
    dy: (normY * 2 - 1) * maxY,
  };
}
