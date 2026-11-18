import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data/rooms');

// Ensure storage directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const saveTimers = new Map();

/**
 * Persists room state to disk asynchronously with a debounced flush (500ms)
 * to avoid excessive disk I/O under high drawing frequency.
 */
export function queueRoomSave(roomId, roomData) {
  if (saveTimers.has(roomId)) {
    clearTimeout(saveTimers.get(roomId));
  }

  const timer = setTimeout(() => {
    saveRoomImmediate(roomId, roomData);
    saveTimers.delete(roomId);
  }, 500);

  saveTimers.set(roomId, timer);
}

/**
 * Synchronous / Immediate atomic save of room data
 */
export function saveRoomImmediate(roomId, roomData) {
  try {
    const filePath = path.join(DATA_DIR, `${roomId}.json`);
    const tempPath = `${filePath}.tmp`;
    
    const payload = JSON.stringify({
      roomId,
      seq: roomData.seq || 0,
      elements: Array.from(roomData.elements.values()),
      createdAt: roomData.createdAt || Date.now(),
      updatedAt: Date.now()
    }, null, 2);

    fs.writeFileSync(tempPath, payload, 'utf-8');
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`[AetherBoard Storage] Failed to persist room ${roomId}:`, err);
  }
}

/**
 * Loads persisted room state on server startup or room creation
 */
export function loadRoomState(roomId) {
  try {
    const filePath = path.join(DATA_DIR, `${roomId}.json`);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);
    const elementsMap = new Map();

    if (Array.isArray(data.elements)) {
      for (const el of data.elements) {
        if (!el.isDeleted) {
          elementsMap.set(el.id, el);
        }
      }
    }

    return {
      roomId,
      seq: data.seq || 0,
      elements: elementsMap,
      createdAt: data.createdAt || Date.now()
    };
  } catch (err) {
    console.error(`[AetherBoard Storage] Failed to load room ${roomId}:`, err);
    return null;
  }
}
