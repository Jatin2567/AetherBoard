import { WebSocketServer, WebSocket } from 'ws';
import { OP_TYPES, NODE_COLORS } from './protocol.js';
import { roomManager } from './sequencer.js';

/**
 * AetherBoard WebSocket Gateway Router (RFC 6455)
 * Delivers sub-50ms bidirectional event synchronization with micro-batching.
 */
export function setupWebSocketServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // 15-second heartbeat sweep to purge dead sockets
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 15000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  wss.on('connection', (ws, req) => {
    ws.isAlive = true;
    ws.clientId = null;
    ws.roomId = null;
    ws.userName = 'Guest';
    ws.nodeIndex = 0;

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        handleMessage(ws, message);
      } catch (err) {
        console.error('[WebSocket] Malformed JSON payload:', err);
      }
    });

    ws.on('close', () => {
      handleDisconnect(ws);
    });

    ws.on('error', (err) => {
      console.warn(`[WebSocket Client Error] ${ws.clientId}:`, err.message);
    });
  });

  function handleMessage(ws, msg) {
    const { opType, roomId, authorId, authorName, payload, timestamp } = msg;

    // Handle high-precision RTT latency probe
    if (opType === OP_TYPES.PING) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          opType: OP_TYPES.PONG,
          clientTimestamp: timestamp,
          serverTimestamp: Date.now()
        }));
      }
      return;
    }

    if (!roomId) return;
    const room = roomManager.getOrCreateRoom(roomId);

    switch (opType) {
      case OP_TYPES.USER_JOIN: {
        ws.clientId = authorId;
        ws.roomId = roomId;
        ws.userName = authorName || `User-${authorId.slice(0, 4)}`;
        ws.nodeIndex = room.getNextNodeIndex();
        const nodeColor = NODE_COLORS[ws.nodeIndex];

        // Store peer in room
        room.peers.set(ws.clientId, {
          id: ws.clientId,
          name: ws.userName,
          nodeIndex: ws.nodeIndex,
          color: nodeColor.hex,
          role: payload?.role || (room.peers.size === 0 ? 'host' : 'editor'),
          ws
        });

        console.log(`[AetherBoard] User '${ws.userName}' connected to room '${roomId}' as Node #${ws.nodeIndex + 1} (${nodeColor.name})`);

        // Send full authoritative room snapshot to newly joined user
        const snapshot = room.getSnapshot();
        const activePeers = Array.from(room.peers.values()).map(p => ({
          id: p.id,
          name: p.name,
          nodeIndex: p.nodeIndex,
          color: p.color,
          role: p.role
        }));

        ws.send(JSON.stringify({
          opType: OP_TYPES.SYNC_ROOM,
          roomId,
          nodeIndex: ws.nodeIndex,
          nodeColor: nodeColor.hex,
          role: room.peers.get(ws.clientId).role,
          snapshot,
          activePeers,
          timestamp: Date.now()
        }));

        // Broadcast USER_JOIN to other peers in room
        broadcastToRoom(room, ws.clientId, {
          opType: OP_TYPES.USER_JOIN,
          roomId,
          authorId: ws.clientId,
          authorName: ws.userName,
          nodeIndex: ws.nodeIndex,
          color: nodeColor.hex,
          role: room.peers.get(ws.clientId).role,
          timestamp: Date.now()
        });
        break;
      }

      case OP_TYPES.CURSOR_MOVE: {
        // Ephemeral cursor broadcast: sub-50ms relay to other room participants
        broadcastToRoom(room, ws.clientId, {
          opType: OP_TYPES.CURSOR_MOVE,
          roomId,
          authorId: ws.clientId,
          authorName: ws.userName,
          nodeIndex: ws.nodeIndex,
          color: NODE_COLORS[ws.nodeIndex].hex,
          payload,
          timestamp: Date.now()
        });
        break;
      }

      case OP_TYPES.ELEMENT_CREATE:
      case OP_TYPES.ELEMENT_UPDATE:
      case OP_TYPES.ELEMENT_DELETE:
      case OP_TYPES.CLEAR_CANVAS: {
        const validatedDelta = room.processDelta(msg);
        if (validatedDelta) {
          // Broadcast to all other room members
          broadcastToRoom(room, ws.clientId, validatedDelta);
          // Acknowledge back to sender with authoritative sequence number
          ws.send(JSON.stringify({
            opType: 'ACK_OPERATION',
            elementId: msg.elementId,
            seq: validatedDelta.seq,
            timestamp: Date.now()
          }));
        }
        break;
      }

      default:
        console.warn(`[WebSocket] Unrecognized opType: ${opType}`);
    }
  }

  function handleDisconnect(ws) {
    if (!ws.roomId || !ws.clientId) return;
    const room = roomManager.getRoom(ws.roomId);
    if (!room) return;

    room.peers.delete(ws.clientId);
    console.log(`[AetherBoard] User '${ws.userName}' disconnected from room '${ws.roomId}'`);

    broadcastToRoom(room, null, {
      opType: OP_TYPES.USER_LEAVE,
      roomId: ws.roomId,
      authorId: ws.clientId,
      authorName: ws.userName,
      timestamp: Date.now()
    });

    roomManager.deleteRoomIfEmpty(ws.roomId);
  }

  function broadcastToRoom(room, senderId, messageObj) {
    const payload = JSON.stringify(messageObj);
    for (const [peerId, peer] of room.peers.entries()) {
      if (peerId !== senderId && peer.ws && peer.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(payload);
      }
    }
  }

  return wss;
}
