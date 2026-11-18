import { DeltaMessage, OpType, RemoteCursor, RoomPeer, CanvasElement, WhiteboardSnapshot } from '../types/protocol';
import { enqueueOfflineDelta, flushOfflineQueue } from './indexedDB';

export type ConnectionStatus = 'connected' | 'connecting' | 'offline';

export interface SocketCallbacks {
  onConnectionChange: (status: ConnectionStatus) => void;
  onSyncRoom: (snapshot: WhiteboardSnapshot, activePeers: RoomPeer[], nodeIndex: number, nodeColor: string, role: string) => void;
  onRemoteDelta: (delta: DeltaMessage) => void;
  onRemoteCursor: (cursor: { clientId: string; userName: string; nodeIndex: number; color: string; x: number; y: number; isDrawing: boolean }) => void;
  onUserJoin: (peer: RoomPeer) => void;
  onUserLeave: (authorId: string) => void;
  onLatencyUpdate: (rttMs: number) => void;
}

export class AetherSocketClient {
  private ws: WebSocket | null = null;
  private roomId: string;
  private clientId: string;
  private userName: string;
  private callbacks: SocketCallbacks;
  private lamportClock = 0;
  private isExplicitlyClosed = false;
  private reconnectAttempts = 0;
  private pingInterval: any = null;
  private rttMs = 12; // Initial seed estimate

  // Telemetry counters
  public packetsSent = 0;
  public packetsReceived = 0;
  public rawBytesTransferred = 0;
  public compressedBytesTransferred = 0;

  constructor(roomId: string, clientId: string, userName: string, callbacks: SocketCallbacks) {
    this.roomId = roomId;
    this.clientId = clientId;
    this.userName = userName;
    this.callbacks = callbacks;
    this.connect();
  }

  private getWebSocketUrl(): string {
    const isHttps = window.location.protocol === 'https:';
    const proto = isHttps ? 'wss:' : 'ws:';
    
    // In dev mode (vite on port 3000), point to port 5000; in production use same origin
    let host = window.location.host;
    if (window.location.port === '3000') {
      host = `${window.location.hostname}:5000`;
    }
    return `${proto}//${host}/ws`;
  }

  public connect() {
    this.isExplicitlyClosed = false;
    this.callbacks.onConnectionChange('connecting');

    try {
      const url = this.getWebSocketUrl();
      this.ws = new WebSocket(url);

      this.ws.onopen = async () => {
        this.reconnectAttempts = 0;
        this.callbacks.onConnectionChange('connected');

        // Send USER_JOIN
        this.send({
          opType: 'USER_JOIN',
          roomId: this.roomId,
          authorId: this.clientId,
          authorName: this.userName,
          timestamp: Date.now()
        });

        // Start RTT latency heartbeats
        this.startPingSweep();

        // Flush any offline operations queued while disconnected
        const queued = await flushOfflineQueue();
        if (queued.length > 0) {
          console.log(`[AetherBoard] Syncing ${queued.length} offline operations to server...`);
          for (const delta of queued) {
            this.send(delta);
          }
        }
      };

      this.ws.onmessage = (event) => {
        this.packetsReceived++;
        try {
          const rawStr = event.data.toString();
          this.compressedBytesTransferred += new TextEncoder().encode(rawStr).length;

          const msg = JSON.parse(rawStr);

          // Update Lamport clock: max(local, remote) + 1
          if (msg.lamportTs) {
            this.lamportClock = Math.max(this.lamportClock, msg.lamportTs) + 1;
          }

          this.handleIncomingMessage(msg);
        } catch (err) {
          console.warn('[SocketClient] Failed to parse message:', err);
        }
      };

      this.ws.onclose = () => {
        this.cleanupPing();
        this.callbacks.onConnectionChange('offline');
        if (!this.isExplicitlyClosed) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = (err) => {
        console.warn('[SocketClient] Connection error:', err);
      };
    } catch (err) {
      this.callbacks.onConnectionChange('offline');
      this.scheduleReconnect();
    }
  }

  private handleIncomingMessage(msg: any) {
    switch (msg.opType) {
      case 'PONG': {
        const rtt = Date.now() - msg.clientTimestamp;
        this.rttMs = Math.round((this.rttMs * 0.7) + (rtt * 0.3)); // Smoothed EMA
        this.callbacks.onLatencyUpdate(this.rttMs);
        break;
      }

      case 'SYNC_ROOM': {
        this.callbacks.onSyncRoom(
          msg.snapshot,
          msg.activePeers,
          msg.nodeIndex,
          msg.nodeColor,
          msg.role
        );
        break;
      }

      case 'USER_JOIN': {
        this.callbacks.onUserJoin({
          id: msg.authorId,
          name: msg.authorName,
          nodeIndex: msg.nodeIndex,
          color: msg.color,
          role: msg.role,
          joinedAt: msg.timestamp
        });
        break;
      }

      case 'USER_LEAVE': {
        this.callbacks.onUserLeave(msg.authorId);
        break;
      }

      case 'CURSOR_MOVE': {
        if (msg.payload) {
          this.callbacks.onRemoteCursor({
            clientId: msg.authorId,
            userName: msg.authorName,
            nodeIndex: msg.nodeIndex,
            color: msg.color,
            x: msg.payload.x,
            y: msg.payload.y,
            isDrawing: !!msg.payload.isDrawing
          });
        }
        break;
      }

      case 'ELEMENT_CREATE':
      case 'ELEMENT_UPDATE':
      case 'ELEMENT_DELETE':
      case 'CLEAR_CANVAS': {
        this.callbacks.onRemoteDelta(msg);
        break;
      }
    }
  }

  public send(delta: Partial<DeltaMessage>) {
    this.lamportClock += 1;
    const fullMsg: DeltaMessage = {
      opType: delta.opType || 'ELEMENT_CREATE',
      roomId: this.roomId,
      authorId: this.clientId,
      authorName: this.userName,
      lamportTs: this.lamportClock,
      timestamp: Date.now(),
      ...delta
    };

    const serialized = JSON.stringify(fullMsg);
    this.packetsSent++;
    this.compressedBytesTransferred += new TextEncoder().encode(serialized).length;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(serialized);
    } else {
      // Offline mode: queue in IndexedDB for post-reconnect replication
      enqueueOfflineDelta(fullMsg);
    }
  }

  public sendCursor(x: number, y: number, isDrawing: boolean) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const msg = {
        opType: 'CURSOR_MOVE' as OpType,
        roomId: this.roomId,
        authorId: this.clientId,
        authorName: this.userName,
        payload: { x, y, isDrawing },
        timestamp: Date.now()
      };
      this.ws.send(JSON.stringify(msg));
    }
  }

  private startPingSweep() {
    this.cleanupPing();
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          opType: 'PING',
          timestamp: Date.now()
        }));
      }
    }, 3000);
  }

  private cleanupPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect() {
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 8000);
    this.reconnectAttempts++;
    setTimeout(() => {
      if (!this.isExplicitlyClosed) {
        this.connect();
      }
    }, delay);
  }

  public close() {
    this.isExplicitlyClosed = true;
    this.cleanupPing();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
