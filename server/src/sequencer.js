import { OP_TYPES, resolveLWW } from './protocol.js';
import { queueRoomSave, loadRoomState } from './persistence.js';

/**
 * Manages in-memory state and authoritative sequencing for an AetherBoard room.
 */
export class RoomState {
  constructor(roomId) {
    this.roomId = roomId;
    this.seq = 0;              // Monotonic authoritative sequence counter
    this.elements = new Map(); // Scene graph: elementId -> CanvasElement
    this.peers = new Map();    // clientId -> { id, name, nodeIndex, role, ws }
    this.createdAt = Date.now();
    this.nodeIndexCounter = 0; // Rotates across 5-Dot cluster slots (0..4)

    // Attempt restoring existing room from disk snapshot
    const saved = loadRoomState(roomId);
    if (saved) {
      this.seq = saved.seq;
      this.elements = saved.elements;
      this.createdAt = saved.createdAt;
      console.log(`[AetherBoard] Restored room '${roomId}' from persistent snapshot with ${this.elements.size} elements.`);
    }
  }

  getNextNodeIndex() {
    // Find an unused node index (0..4) or cycle through
    const usedIndices = new Set();
    for (const peer of this.peers.values()) {
      usedIndices.add(peer.nodeIndex);
    }
    for (let i = 0; i < 5; i++) {
      if (!usedIndices.has(i)) {
        return i;
      }
    }
    return (this.nodeIndexCounter++) % 5;
  }

  processDelta(delta) {
    // Increment monotonic authoritative sequence
    this.seq += 1;
    const validatedDelta = {
      ...delta,
      seq: this.seq,
      serverTimestamp: Date.now()
    };

    switch (delta.opType) {
      case OP_TYPES.ELEMENT_CREATE: {
        const el = delta.payload;
        if (el && el.id) {
          el.seq = this.seq;
          el.lamportTs = delta.lamportTs || this.seq;
          el.authorId = delta.authorId;
          this.elements.set(el.id, el);
          queueRoomSave(this.roomId, this);
        }
        break;
      }

      case OP_TYPES.ELEMENT_UPDATE: {
        const update = delta.payload;
        if (update && update.id) {
          const existing = this.elements.get(update.id);
          // Apply Last-Write-Wins arbitration
          if (resolveLWW(existing, delta)) {
            const merged = {
              ...(existing || {}),
              ...update,
              seq: this.seq,
              lamportTs: delta.lamportTs || this.seq,
              updatedAt: Date.now()
            };
            this.elements.set(update.id, merged);
            queueRoomSave(this.roomId, this);
          } else {
            console.log(`[LWW Conflict] Rejected mutation for element ${update.id}: existing ts is newer.`);
            return null; // Operation rejected by LWW arbitration
          }
        }
        break;
      }

      case OP_TYPES.ELEMENT_DELETE: {
        const { elementId } = delta.payload || {};
        if (elementId && this.elements.has(elementId)) {
          this.elements.delete(elementId);
          queueRoomSave(this.roomId, this);
        }
        break;
      }

      case OP_TYPES.CLEAR_CANVAS: {
        this.elements.clear();
        queueRoomSave(this.roomId, this);
        break;
      }

      default:
        break;
    }

    return validatedDelta;
  }

  getSnapshot() {
    return {
      roomId: this.roomId,
      seq: this.seq,
      elements: Array.from(this.elements.values()),
      createdAt: this.createdAt
    };
  }
}

/**
 * Global Room Repository Manager
 */
class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  getOrCreateRoom(roomId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new RoomState(roomId));
    }
    return this.rooms.get(roomId);
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  deleteRoomIfEmpty(roomId) {
    const room = this.rooms.get(roomId);
    if (room && room.peers.size === 0) {
      // Room stays in memory cache or persists to disk
      // No need to delete immediately so reconnecting users get the state
    }
  }
}

export const roomManager = new RoomManager();
