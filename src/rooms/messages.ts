// ═══════════════════════════════════════════════════════════════════
// NETWORK MESSAGES - Client ↔ Server Communication Protocol
// ═══════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────
// CLIENT → SERVER Messages
// ─────────────────────────────────────────────────────────────────

export interface SpawnUnitMessage {
  x: number;
  y: number;
  unitType: string; // "knight", "archer", "giant", etc.
}

export interface PlaySpellMessage {
  x: number;
  y: number;
  spellType: string; // "fireball", "arrows", "freeze", etc.
}

export interface EmoteMessage {
  emoteId: string;
}

// ─────────────────────────────────────────────────────────────────
// SERVER → CLIENT Messages
// ─────────────────────────────────────────────────────────────────

export interface EntityUpdateDto {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  type: string;
  team: number;
  isAlive: boolean;
}

export interface MatchOverMessage {
  winner: number; // 0 = Team1, 1 = Team2
  message: string; // "Victory!" or "Defeat!"
}

// ─────────────────────────────────────────────────────────────────
// MESSAGE TYPES (for type-safe message handling)
// ─────────────────────────────────────────────────────────────────

export const MessageTypes = {
  // Client → Server
  SPAWN_UNIT: "spawn-unit",
  PLAY_SPELL: "play-spell",
  EMOTE: "emote",
  SURRENDER: "surrender",

  // Server → Client
  ENTITY_UPDATE: "entity-update",
  MATCH_OVER: "match-over",
} as const;
