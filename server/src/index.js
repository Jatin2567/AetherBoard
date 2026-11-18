import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { setupWebSocketServer } from './websocket.js';
import { roomManager } from './sequencer.js';
import { getLanAddresses, getPrimaryLanIp } from './lanHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0'; // Listen on all network interfaces for LAN connectivity

app.use(cors());
app.use(express.json());

// API: Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'AetherBoard Real-Time Multi-User Whiteboard',
    version: '1.0.0-academic',
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// API: LAN Info & Discovered Network Addresses (for Offline Classroom Wi-Fi)
app.get('/api/lan-info', (req, res) => {
  const addresses = getLanAddresses();
  const primaryIp = getPrimaryLanIp();
  res.json({
    primaryIp,
    port: PORT,
    localUrl: `http://localhost:${PORT}`,
    lanUrl: primaryIp !== 'localhost' ? `http://${primaryIp}:${PORT}` : null,
    interfaces: addresses
  });
});

// API: Room Metadata & Active Peer Count
app.get('/api/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = roomManager.getRoom(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  res.json({
    roomId: room.roomId,
    elementCount: room.elements.size,
    peerCount: room.peers.size,
    seq: room.seq,
    createdAt: room.createdAt,
    peers: Array.from(room.peers.values()).map(p => ({
      id: p.id,
      name: p.name,
      nodeIndex: p.nodeIndex,
      color: p.color,
      role: p.role
    }))
  });
});

// Serve Client Static Files in Production / Offline Host Mode
const clientBuildPath = path.resolve(__dirname, '../public');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.use((req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.send(`
      <div style="font-family:sans-serif; padding:40px; text-align:center; background:#0f172a; color:#f8fafc; min-height:100vh;">
        <h1 style="color:#38bdf8;">AetherBoard Real-Time Server Active</h1>
        <p>WebSocket Gateway running on port ${PORT}.</p>
        <p>Run <code>npm run build</code> in the client or run Vite dev server on port 3000.</p>
      </div>
    `);
  });
}

// Initialize WebSocket Gateway on RFC 6455
setupWebSocketServer(server);

// Start server listening on all network interfaces
server.listen(PORT, HOST, () => {
  const primaryIp = getPrimaryLanIp();
  console.log(`
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║     ⚡ AETHERBOARD: REAL-TIME CONCURRENT WHITEBOARD SYSTEM ⚡              ║
║        Major Project-1 • IILM University • Dept. of CSE                   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
  ► Local Access:         http://localhost:${PORT}
  ► Offline Classroom LAN: http://${primaryIp}:${PORT}
  ► WebSocket Gateway:    ws://${primaryIp}:${PORT}/ws
  ► Concurrency Engine:   Deterministic LWW (Last-Write-Wins)
  ► Five-Dot Topology:    Active (Sub-50ms Micro-Batching)
  ► Offline Persistence:  Embedded Zero-Data-Loss Snapshot Storage
═════════════════════════════════════════════════════════════════════════════
  `);
});
