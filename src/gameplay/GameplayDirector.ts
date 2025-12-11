// ═══════════════════════════════════════════════════════════════════
// GAMEPLAY DIRECTOR - Core Simulation System
// ═══════════════════════════════════════════════════════════════════
// This is the authoritative gameplay system that handles all entity logic:
// - Movement and pathfinding
// - Combat and targeting
// - Entity spawning and death
// - Physics simulation
// ═══════════════════════════════════════════════════════════════════

import { Entity, EntityTeam, EntityStats } from "./types";

export class GameplayDirector {
  private entities: Entity[] = [];
  private nextEntityId = 1;

  // ─────────────────────────────────────────────────────────────────
  // MAIN UPDATE LOOP
  // ─────────────────────────────────────────────────────────────────
  update(dt: number): void {
    for (const entity of this.entities) {
      if (!entity.isAlive) continue;

      // Update movement
      this.updateMovement(entity, dt);

      // Update combat
      this.updateCombat(entity, dt);
    }

    // Remove dead entities (cleanup)
    this.entities = this.entities.filter((e) => e.isAlive);
  }

  // ─────────────────────────────────────────────────────────────────
  // MOVEMENT SYSTEM
  // ─────────────────────────────────────────────────────────────────
  private updateMovement(entity: Entity, dt: number): void {
    if (entity.isBuilding) return; // Buildings don't move

    // Try to acquire target if none
    if (!entity.target || !entity.target.isAlive) {
      entity.target = this.acquireTarget(entity);
    }

    // Stop if in attack range
    if (
      entity.target &&
      this.isInRange(entity, entity.target, entity.stats.attackRange)
    ) {
      return;
    }

    // Move forward or toward target
    let dirX = 0;
    let dirY = 0;

    if (entity.target && entity.target.isAlive) {
      // Move toward target
      dirX = entity.target.x - entity.x;
      dirY = entity.target.y - entity.y;
      const dist = Math.sqrt(dirX * dirX + dirY * dirY);
      if (dist > 0) {
        dirX /= dist;
        dirY /= dist;
      }
    } else {
      // Move forward along lane (Team1 goes +Y, Team2 goes -Y)
      dirY = entity.team === EntityTeam.Team1 ? 1 : -1;
    }

    entity.x += dirX * entity.stats.moveSpeed * dt;
    entity.y += dirY * entity.stats.moveSpeed * dt;
  }

  // ─────────────────────────────────────────────────────────────────
  // COMBAT SYSTEM
  // ─────────────────────────────────────────────────────────────────
  private updateCombat(entity: Entity, dt: number): void {
    if (!entity.target || !entity.target.isAlive) return;

    // Check if in attack range
    if (!this.isInRange(entity, entity.target, entity.stats.attackRange)) {
      return;
    }

    // Update attack cooldown
    entity.attackCooldown -= dt;
    if (entity.attackCooldown <= 0) {
      // Attack!
      this.dealDamage(entity, entity.target);
      entity.attackCooldown = 1.0 / entity.stats.attackSpeed;
    }
  }

  private dealDamage(attacker: Entity, target: Entity): void {
    target.stats.currentHP -= attacker.stats.attackDamage;
    if (target.stats.currentHP <= 0) {
      target.stats.currentHP = 0;
      target.isAlive = false;
      console.log(`[Server] Entity ${target.id} (${target.type}) died`);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // TARGETING SYSTEM
  // ─────────────────────────────────────────────────────────────────
  private acquireTarget(entity: Entity): Entity | null {
    let closest: Entity | null = null;
    let closestDist = entity.stats.aggroRange * entity.stats.aggroRange;

    for (const other of this.entities) {
      if (!other.isAlive || other.team === entity.team) continue;

      const distSq = (other.x - entity.x) ** 2 + (other.y - entity.y) ** 2;
      if (distSq < closestDist) {
        closest = other;
        closestDist = distSq;
      }
    }

    return closest;
  }

  private isInRange(entity: Entity, target: Entity, range: number): boolean {
    const distSq = (target.x - entity.x) ** 2 + (target.y - entity.y) ** 2;
    return distSq <= range * range;
  }

  // ─────────────────────────────────────────────────────────────────
  // SPAWN SYSTEM
  // ─────────────────────────────────────────────────────────────────
  spawnEntity(
    type: string,
    x: number,
    y: number,
    team: EntityTeam,
    isBuilding = false
  ): Entity {
    const stats = this.getStatsForType(type);
    const entity: Entity = {
      id: this.nextEntityId++,
      x,
      y,
      team,
      type,
      stats,
      target: null,
      isAlive: true,
      attackCooldown: 0,
      isBuilding,
    };

    this.entities.push(entity);
    console.log(`[Server] Spawned ${type} (id=${entity.id}) at (${x}, ${y})`);
    return entity;
  }

  private getStatsForType(type: string): EntityStats {
    // Entity configurations (you can move this to a separate config file later)
    const configs: Record<string, EntityStats> = {
      knight: {
        maxHP: 100,
        currentHP: 100,
        moveSpeed: 2,
        attackRange: 1.5,
        attackDamage: 20,
        attackSpeed: 1.5,
        aggroRange: 5,
      },
      archer: {
        maxHP: 60,
        currentHP: 60,
        moveSpeed: 1.5,
        attackRange: 4,
        attackDamage: 15,
        attackSpeed: 1.2,
        aggroRange: 5,
      },
      giant: {
        maxHP: 300,
        currentHP: 300,
        moveSpeed: 1,
        attackRange: 1.5,
        attackDamage: 50,
        attackSpeed: 1,
        aggroRange: 5,
      },
      tower: {
        maxHP: 5000,
        currentHP: 5000,
        moveSpeed: 0,
        attackRange: 6,
        attackDamage: 50,
        attackSpeed: 1,
        aggroRange: 6,
      },
    };

    return { ...(configs[type] || configs.knight) };
  }

  // ─────────────────────────────────────────────────────────────────
  // PUBLIC ACCESSORS
  // ─────────────────────────────────────────────────────────────────
  getEntities(): Entity[] {
    return this.entities;
  }

  getEntity(id: number): Entity | undefined {
    return this.entities.find((e) => e.id === id);
  }

  getEntitiesByTeam(team: EntityTeam): Entity[] {
    return this.entities.filter((e) => e.team === team && e.isAlive);
  }
}
