import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AvatarId, DivisionId, Visitor, ZoneId } from "@/types/visitor";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project-id") &&
  !supabaseAnonKey.includes("your-supabase-anon-key");

// Use placeholder values during build/unconfigured state so createClient does not throw at import time
const clientUrl = isSupabaseConfigured
  ? supabaseUrl
  : "https://placeholder.supabase.co";
const clientKey = isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key";

export const supabase: SupabaseClient = createClient(clientUrl, clientKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

/**
 * Safely normalizes a row returned by Supabase into a strongly-typed Visitor.
 */
export function normalizeVisitorRow(row: Record<string, unknown>): Visitor {
  const rawVisited = Array.isArray(row.visited_zones) ? row.visited_zones : [];
  const validDivisions: DivisionId[] = [
    "web-app",
    "ui-ux",
    "cloud-db",
    "game-dev",
    "qa-sec",
  ];
  const visitedZones = rawVisited.filter((z): z is DivisionId =>
    typeof z === "string" && validDivisions.includes(z as DivisionId)
  );

  return {
    id: String(row.id ?? ""),
    visitor_number: Number(row.visitor_number ?? 0),
    name: String(row.name ?? ""),
    school_name: String(row.school_name ?? ""),
    whatsapp: String(row.whatsapp ?? ""),
    avatar_id: (row.avatar_id as AvatarId) ?? "char_1",
    current_zone: (row.current_zone as ZoneId) ?? "lobby",
    visited_zones: visitedZones,
    last_action: typeof row.last_action === "string" ? row.last_action : "spawn",
    action_updated_at: String(row.action_updated_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}
