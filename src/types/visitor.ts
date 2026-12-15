export type DivisionId = "web-app" | "ui-ux" | "cloud-db" | "game-dev" | "qa-sec";

export type ZoneId = "lobby" | DivisionId;

export type AvatarId =
  | "char_1"
  | "char_2"
  | "char_3"
  | "char_4"
  | "char_5"
  | "char_6"
  | "char_7"
  | "char_8";

export type QuickReactionType = "wave" | "jump" | "hello";

export type ActionType = "spawn" | QuickReactionType | `visit:${DivisionId}` | string;

export interface Visitor {
  id: string;
  visitor_number: number;
  name: string;
  school_name: string;
  whatsapp: string;
  avatar_id: AvatarId;
  current_zone: ZoneId;
  visited_zones: DivisionId[];
  last_action: ActionType | null;
  action_updated_at: string;
  created_at: string;
}

export interface DivisionInfo {
  id: DivisionId;
  name: string;
  shortName: string;
  analogy: string;
  coreWork: string;
  examples: string;
  bestFor: string;
  accentHex: string;
  bgRgba: string;
  badgeTextHex: string;
  x: number; // percentage on /display map
  y: number; // percentage on /display map
}
