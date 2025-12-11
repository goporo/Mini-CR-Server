// ═══════════════════════════════════════════════════════════════════
// ENTITY TYPES AND INTERFACES
// ═══════════════════════════════════════════════════════════════════

export enum EntityTeam {
  Team1 = 0,
  Team2 = 1,
}

export interface EntityStats {
  maxHP: number;
  currentHP: number;
  moveSpeed: number;
  attackRange: number;
  attackDamage: number;
  attackSpeed: number;
  aggroRange: number;
}

export interface Entity {
  id: number;
  x: number;
  y: number;
  team: EntityTeam;
  type: string; // "knight", "tower", "archer", etc.
  stats: EntityStats;
  target: Entity | null;
  isAlive: boolean;
  attackCooldown: number;
  isBuilding: boolean;
}

export interface SpawnUnitMessage {
  x: number;
  y: number;
  unitType: string;
}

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
