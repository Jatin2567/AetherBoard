/**
 * AetherBoard Real-Time Protocol & Concurrency Specification
 * Implements Monotonic Lamport Timestamped Last-Write-Wins (LWW)
 * and Coordinate Delta Compression as defined in Major Project-1 Synopsis.
 */

// Canonical Five-Dot Node Cluster Colors
export const NODE_COLORS = [
  { id: 'node-1', name: 'Cyan (Initiator)', hex: '#00f0ff', bg: 'rgba(0, 240, 255, 0.15)' },
  { id: 'node-2', name: 'Emerald (Peer 1)', hex: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' },
  { id: 'node-3', name: 'Amber (Peer 2)', hex: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  { id: 'node-4', name: 'Violet (Peer 3)', hex: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' },
  { id: 'node-5', name: 'Rose (Peer 4)', hex: '#f43f5e', bg: 'rgba(244, 63, 94, 0.15)' },
];

export const OP_TYPES = {
  ELEMENT_CREATE: 'ELEMENT_CREATE',
  ELEMENT_UPDATE: 'ELEMENT_UPDATE',
  ELEMENT_DELETE: 'ELEMENT_DELETE',
  CLEAR_CANVAS: 'CLEAR_CANVAS',
  CURSOR_MOVE: 'CURSOR_MOVE',
  USER_JOIN: 'USER_JOIN',
  USER_LEAVE: 'USER_LEAVE',
  SYNC_ROOM: 'SYNC_ROOM',
  PING: 'PING',
  PONG: 'PONG'
};

export const ELEMENT_TYPES = {
  PENCIL: 'pencil',
  BRUSH: 'brush',
  RECTANGLE: 'rectangle',
  CIRCLE: 'circle',
  LINE: 'line',
  ARROW: 'arrow',
  STICKY: 'sticky',
  TEXT: 'text'
};

/**
 * Deterministic Last-Write-Wins (LWW) Conflict Resolution
 * When concurrent operations target the same element:
 * 1. Higher Lamport timestamp wins
 * 2. If timestamps are tied, lexically higher authorId wins
 */
export function resolveLWW(existingElement, incomingDelta) {
  if (!existingElement) return true; // New element always accepted
  
  const existingTs = existingElement.lamportTs || 0;
  const incomingTs = incomingDelta.lamportTs || 0;

  if (incomingTs > existingTs) {
    return true;
  }
  if (incomingTs < existingTs) {
    return false;
  }

  // Tie-break deterministically using authorId
  const existingAuthor = existingElement.authorId || '';
  const incomingAuthor = incomingDelta.authorId || '';
  return incomingAuthor >= existingAuthor;
}

/**
 * Point Decimation & Distance Epsilon Filter
 * Discards points within epsilon radius during high-speed drawing.
 */
export function decimatePoints(points, epsilon = 2.5) {
  if (!points || points.length <= 2) return points || [];
  
  const filtered = [points[0]];
  let last = points[0];

  for (let i = 1; i < points.length - 1; i++) {
    const pt = points[i];
    const dx = pt.x - last.x;
    const dy = pt.y - last.y;
    const distSq = dx * dx + dy * dy;

    if (distSq >= epsilon * epsilon) {
      filtered.push(pt);
      last = pt;
    }
  }

  // Always retain last endpoint for stroke continuity
  filtered.push(points[points.length - 1]);
  return filtered;
}

/**
 * Coordinate Delta Encoding
 * Encodes an array of {x, y} into a compact delta format:
 * [x0, y0, dx1, dy1, dx2, dy2, ...]
 * Achieving >70% network serialization size reduction vs raw JSON objects.
 */
export function encodeDeltaCoordinates(points) {
  if (!points || points.length === 0) return [];
  const encoded = [Math.round(points[0].x), Math.round(points[0].y)];
  for (let i = 1; i < points.length; i++) {
    const dx = Math.round(points[i].x - points[i - 1].x);
    const dy = Math.round(points[i].y - points[i - 1].y);
    encoded.push(dx, dy);
  }
  return encoded;
}

/**
 * Decode Delta Coordinates back to absolute {x, y} points
 */
export function decodeDeltaCoordinates(encoded) {
  if (!encoded || encoded.length < 2) return [];
  const points = [{ x: encoded[0], y: encoded[1] }];
  let curX = encoded[0];
  let curY = encoded[1];

  for (let i = 2; i < encoded.length; i += 2) {
    curX += encoded[i];
    curY += encoded[i + 1];
    points.push({ x: curX, y: curY });
  }
  return points;
}
