// ═══════════════════════════════════════════════════════════════════
// AI CONTROLLER - Autonomous Enemy Spawning
// ═══════════════════════════════════════════════════════════════════
// This system controls the AI opponent's spawning behavior.
// In a real game, this would be more sophisticated with:
// - Elixir management
// - Card selection strategy
// - Counter-play logic
// - Adaptive difficulty
// ═══════════════════════════════════════════════════════════════════

import { GameplayDirector } from "../GameplayDirector";
import { EntityTeam } from "../types";

export class AIController {
  private spawnCooldown = 0;
  private spawnInterval = 5; // seconds between AI spawns

  update(dt: number, director: GameplayDirector): void {
    this.spawnCooldown -= dt;

    if (this.spawnCooldown <= 0) {
      // AI spawns a random unit
      this.spawnRandomUnit(director);
      this.spawnCooldown = this.spawnInterval;
    }
  }

  private spawnRandomUnit(director: GameplayDirector): void {
    // Choose random unit type
    const unitTypes = ["knight", "archer"];
    const unitType = unitTypes[Math.floor(Math.random() * unitTypes.length)];

    // Choose random spawn position (AI spawns at top of map)
    const x = (Math.random() - 0.5) * 8; // Random x between -4 and 4
    const y = 15; // Top of map

    console.log(`[AI] Spawning ${unitType} at (${x}, ${y})`);
    director.spawnEntity(unitType, x, y, EntityTeam.Team2);
  }

  setSpawnInterval(interval: number): void {
    this.spawnInterval = interval;
  }
}
