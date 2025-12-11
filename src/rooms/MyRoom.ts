// ═══════════════════════════════════════════════════════════════════
// CLASH ROOM - Main Game Room (Server-Authoritative)
// ═══════════════════════════════════════════════════════════════════
// This is the main multiplayer room where all Clash Royale gameplay happens.
// Features:
// - Server-authoritative simulation (anti-cheat)
// - 20 ticks per second (50ms intervals)
// - Entity synchronization to all clients
// - Player spawn commands
// - AI opponent
// - Win condition detection
// ═══════════════════════════════════════════════════════════════════

import { Room, Client } from "@colyseus/core";
import { MyRoomState } from "./schema/MyRoomState";
import { GameplayDirector } from "../gameplay/GameplayDirector";
import { AIController } from "../gameplay/systems/AIController";
import { MatchEndDetector } from "../gameplay/systems/MatchEndDetector";
import {
  EntityTeam,
  SpawnUnitMessage,
  EntityUpdateDto,
} from "../gameplay/types";

export class MyRoom extends Room<MyRoomState> {
  maxClients = 2;
  private director!: GameplayDirector;
  private ai!: AIController;
  private matchEnd!: MatchEndDetector;

  onCreate(options: any) {
    console.log("═══════════════════════════════════════════════════════════");
    console.log("🎮 Clash Royale Room Created!");
    console.log("═══════════════════════════════════════════════════════════");

    // Initialize state
    this.setState(new MyRoomState());

    // Initialize gameplay systems
    this.director = new GameplayDirector();
    this.ai = new AIController();
    this.matchEnd = new MatchEndDetector();

    // Spawn initial buildings (towers)
    this.spawnInitialBuildings();

    // Register message handlers
    this.onMessage("spawn-unit", (client, message: SpawnUnitMessage) => {
      this.handleSpawnUnit(client, message);
    });

    // Start simulation loop (20 ticks per second = 50ms)
    this.setSimulationInterval((dt) => this.onSimulationTick(dt), 50);
  }

  // ─────────────────────────────────────────────────────────────────
  // INITIAL SETUP
  // ─────────────────────────────────────────────────────────────────
  private spawnInitialBuildings(): void {
    console.log("[Server] Spawning initial towers...");

    // Team 1 (Player) towers - Bottom of map
    this.director.spawnEntity("tower", -5.5, -3, EntityTeam.Team1, true);
    this.director.spawnEntity("tower", 5.5, -3, EntityTeam.Team1, true);
    this.director.spawnEntity("tower", 0, -6.5, EntityTeam.Team1, true); // King tower

    // Team 2 (AI) towers - Top of map
    this.director.spawnEntity("tower", 0, 17.5, EntityTeam.Team2, true); // King tower
    this.director.spawnEntity("tower", -5.5, 15, EntityTeam.Team2, true);
    this.director.spawnEntity("tower", 5.5, 15, EntityTeam.Team2, true);

    console.log("[Server] ✅ All towers spawned!");
  }

  // ─────────────────────────────────────────────────────────────────
  // MESSAGE HANDLERS
  // ─────────────────────────────────────────────────────────────────
  private handleSpawnUnit(client: Client, message: SpawnUnitMessage): void {
    const { x, y, unitType } = message;
    console.log(
      `[Server] 📤 Client ${client.sessionId.substr(
        0,
        6
      )} spawning ${unitType} at (${x.toFixed(1)}, ${y.toFixed(1)})`
    );

    // TODO: Add validation:
    // - Check if player has enough elixir
    // - Check if spawn position is valid
    // - Check if unit type is valid
    // - Check if player is allowed to spawn (cooldown, match state, etc.)

    // Spawn the unit for Team 1 (Player)
    this.director.spawnEntity(unitType, x, y, EntityTeam.Team1);
  }

  // ─────────────────────────────────────────────────────────────────
  // SIMULATION LOOP (20 ticks/sec)
  // ─────────────────────────────────────────────────────────────────
  private onSimulationTick(dt: number): void {
    // Convert dt from milliseconds to seconds
    const dtSeconds = dt / 1000;

    // Update all gameplay systems
    this.director.update(dtSeconds);
    this.ai.update(dtSeconds, this.director);
    this.matchEnd.update(this.director);

    // Broadcast game state to all clients
    this.broadcastGameState();

    // Check if match is over
    if (this.matchEnd.isMatchOver()) {
      this.broadcast("match-over", {
        winner: this.matchEnd.getWinner(),
        message:
          this.matchEnd.getWinner() === EntityTeam.Team1
            ? "Victory!"
            : "Defeat!",
      });
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // GAME STATE BROADCASTING
  // ─────────────────────────────────────────────────────────────────
  private broadcastGameState(): void {
    const entities = this.director.getEntities();

    // Convert entities to network-friendly format
    const entityUpdates: EntityUpdateDto[] = entities.map((e) => ({
      id: e.id,
      x: e.x,
      y: e.y,
      hp: e.stats.currentHP,
      maxHp: e.stats.maxHP,
      type: e.type,
      team: e.team,
      isAlive: e.isAlive,
    }));

    // Send to all connected clients
    this.broadcast("entity-update", entityUpdates);
  }

  // ─────────────────────────────────────────────────────────────────
  // ROOM LIFECYCLE
  // ─────────────────────────────────────────────────────────────────
  onJoin(client: Client, options: any) {
    console.log(`[Server] ✅ Client ${client.sessionId.substr(0, 6)} joined!`);

    // Send current game state to the new client
    this.broadcastGameState();
  }

  onLeave(client: Client, consented: boolean) {
    console.log(`[Server] ❌ Client ${client.sessionId.substr(0, 6)} left!`);
  }

  onDispose() {
    console.log("[Server] 🗑️  Room", this.roomId, "disposed!");
  }
}
