// ═══════════════════════════════════════════════════════════════════
// MATCH END DETECTOR - Win Condition System
// ═══════════════════════════════════════════════════════════════════
// This system monitors the game state to detect when a team wins.
// Win conditions:
// - All enemy towers destroyed
// - Enemy king tower destroyed (optional)
// - Timeout (higher HP wins)
// ═══════════════════════════════════════════════════════════════════

import { GameplayDirector } from "../GameplayDirector";
import { EntityTeam } from "../types";

export class MatchEndDetector {
  private matchOver = false;
  private winner: EntityTeam | null = null;

  update(director: GameplayDirector): void {
    if (this.matchOver) return;

    const entities = director.getEntities();

    // Check if any towers are still alive for each team
    const team1Towers = entities.filter(
      (e) => e.team === EntityTeam.Team1 && e.type === "tower" && e.isAlive
    );
    const team2Towers = entities.filter(
      (e) => e.team === EntityTeam.Team2 && e.type === "tower" && e.isAlive
    );

    // Check win conditions
    if (team1Towers.length === 0) {
      this.matchOver = true;
      this.winner = EntityTeam.Team2;
      console.log("[Server] ═══════════════════════════════════════");
      console.log("[Server] 🎉 MATCH OVER! TEAM 2 WINS! 🎉");
      console.log("[Server] ═══════════════════════════════════════");
    } else if (team2Towers.length === 0) {
      this.matchOver = true;
      this.winner = EntityTeam.Team1;
      console.log("[Server] ═══════════════════════════════════════");
      console.log("[Server] 🎉 MATCH OVER! TEAM 1 WINS! 🎉");
      console.log("[Server] ═══════════════════════════════════════");
    }
  }

  isMatchOver(): boolean {
    return this.matchOver;
  }

  getWinner(): EntityTeam | null {
    return this.winner;
  }

  reset(): void {
    this.matchOver = false;
    this.winner = null;
  }
}
