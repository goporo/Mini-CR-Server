// ═══════════════════════════════════════════════════════════════════
// ROOM STATE SCHEMA
// ═══════════════════════════════════════════════════════════════════
// This schema defines the synchronized state between server and clients.
// For this Clash Royale clone, we're using message-based updates instead
// of schema-based sync for better performance with many entities.
// ═══════════════════════════════════════════════════════════════════

import { Schema, type } from "@colyseus/schema";

export class MyRoomState extends Schema {
  @type("number") matchTime: number = 0;
  @type("boolean") matchStarted: boolean = false;
  @type("boolean") matchEnded: boolean = false;
}
