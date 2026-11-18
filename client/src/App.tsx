import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  CanvasElement, 
  ToolType, 
  RemoteCursor, 
  RoomPeer, 
  DeltaMessage, 
  NODE_COLORS 
} from './types/protocol';
import { AetherSocketClient, ConnectionStatus } from './realtime/socketClient';
import { saveLocalSnapshot, loadLocalSnapshot } from './realtime/indexedDB';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { PropertyBar } from './components/PropertyBar';
import { TelemetryDrawer } from './components/TelemetryDrawer';
import { CanvasBoard } from './components/CanvasBoard';
import { RemoteCursors } from './components/RemoteCursors';
import { ExportModal } from './components/ExportModal';
import { LobbyModal } from './components/LobbyModal';

export const App: React.FC = () => {
  // Session Identity
  const [roomId, setRoomId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  });
  const [myAuthorId] = useState<string>(() => `user-${Math.random().toString(36).substr(2, 8)}`);
  const [myAuthorName, setMyAuthorName] = useState<string>('Guest');
  const [myNodeIndex, setMyNodeIndex] = useState<number>(0);
  const [myColor, setMyColor] = useState<string>(NODE_COLORS[0].hex);
  const [myRole, setMyRole] = useState<string>('host');

  // Room State & Scene Graph
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [peers, setPeers] = useState<RoomPeer[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, RemoteCursor>>({});
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

  // History Stacks (Undo / Redo)
  const undoStackRef = useRef<CanvasElement[][]>([]);
  const redoStackRef = useRef<CanvasElement[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Active Tool & Styling Properties
  const [activeTool, setActiveTool] = useState<ToolType>('pencil');
  const [strokeColor, setStrokeColor] = useState<string>('#38bdf8'); // Sky blue default
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [fillColor, setFillColor] = useState<string>('transparent');
  const [stickyColor, setStickyColor] = useState<string>('yellow');
  const [fontSize, setFontSize] = useState<number>(22);

  // Telemetry & Benchmarks
  const [latencyMs, setLatencyMs] = useState<number>(14);
  const [fps, setFps] = useState<number>(60);
  const [rawBytes, setRawBytes] = useState<number>(0);
  const [compressedBytes, setCompressedBytes] = useState<number>(0);
  const [savingsPercentage, setSavingsPercentage] = useState<number>(74.2);
  const [authoritativeSeq, setAuthoritativeSeq] = useState<number>(0);
  const [lamportClock, setLamportClock] = useState<number>(1);
  const [packetsSent, setPacketsSent] = useState<number>(0);
  const [packetsReceived, setPacketsReceived] = useState<number>(0);

  // Modals & Drawers
  const [isLobbyOpen, setIsLobbyOpen] = useState<boolean>(!roomId);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isTelemetryOpen, setIsTelemetryOpen] = useState<boolean>(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState<boolean>(false);

  const socketClientRef = useRef<AetherSocketClient | null>(null);

  // Push to Undo Stack
  const pushHistory = useCallback((currentElements: CanvasElement[]) => {
    undoStackRef.current.push([...currentElements]);
    if (undoStackRef.current.length > 40) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
    setCanUndo(true);
    setCanRedo(false);
  }, []);

  // Initialize or Reconnect WebSocket Gateway
  useEffect(() => {
    if (!roomId) return;

    // Load local IndexedDB cache first (Offline-First local survivability)
    loadLocalSnapshot(roomId).then((cached) => {
      if (cached && cached.length > 0 && elements.length === 0) {
        setElements(cached);
      }
    });

    const client = new AetherSocketClient(roomId, myAuthorId, myAuthorName, {
      onConnectionChange: (status) => {
        setConnectionStatus(status);
      },
      onSyncRoom: (snapshot, activePeers, nodeIndex, nodeColor, role) => {
        setAuthoritativeSeq(snapshot.seq);
        setMyNodeIndex(nodeIndex);
        setMyColor(nodeColor);
        setMyRole(role);
        setPeers(activePeers.filter(p => p.id !== myAuthorId));

        if (snapshot.elements && snapshot.elements.length > 0) {
          setElements(snapshot.elements);
          saveLocalSnapshot(roomId, snapshot.elements);
        }
      },
      onRemoteDelta: (delta: DeltaMessage) => {
        setPacketsReceived(p => p + 1);
        if (delta.seq) setAuthoritativeSeq(delta.seq);
        if (delta.lamportTs) setLamportClock(delta.lamportTs);

        switch (delta.opType) {
          case 'ELEMENT_CREATE': {
            const el = delta.payload as CanvasElement;
            setElements(prev => {
              const next = [...prev.filter(e => e.id !== el.id), el];
              saveLocalSnapshot(roomId, next);
              return next;
            });
            break;
          }
          case 'ELEMENT_UPDATE': {
            const el = delta.payload as CanvasElement;
            setElements(prev => {
              const next = prev.map(e => e.id === el.id ? { ...e, ...el } : e);
              saveLocalSnapshot(roomId, next);
              return next;
            });
            break;
          }
          case 'ELEMENT_DELETE': {
            const { elementId } = delta.payload || {};
            setElements(prev => {
              const next = prev.filter(e => e.id !== elementId);
              saveLocalSnapshot(roomId, next);
              return next;
            });
            break;
          }
          case 'CLEAR_CANVAS': {
            setElements([]);
            saveLocalSnapshot(roomId, []);
            break;
          }
        }
      },
      onRemoteCursor: (cursor) => {
        setRemoteCursors(prev => ({
          ...prev,
          [cursor.clientId]: {
            ...prev[cursor.clientId],
            clientId: cursor.clientId,
            userName: cursor.userName,
            nodeIndex: cursor.nodeIndex,
            color: cursor.color,
            targetX: cursor.x,
            targetY: cursor.y,
            isDrawing: cursor.isDrawing,
            lastSeen: Date.now()
          }
        }));
      },
      onUserJoin: (peer) => {
        setPeers(prev => [...prev.filter(p => p.id !== peer.id), peer]);
      },
      onUserLeave: (authorId) => {
        setPeers(prev => prev.filter(p => p.id !== authorId));
        setRemoteCursors(prev => {
          const next = { ...prev };
          delete next[authorId];
          return next;
        });
      },
      onLatencyUpdate: (rtt) => {
        setLatencyMs(rtt);
      }
    });

    socketClientRef.current = client;

    // Purge stale cursors every 8 seconds
    const cursorSweep = setInterval(() => {
      const now = Date.now();
      setRemoteCursors(prev => {
        const next = { ...prev };
        let modified = false;
        for (const id of Object.keys(next)) {
          if (now - next[id].lastSeen > 8000) {
            delete next[id];
            modified = true;
          }
        }
        return modified ? next : prev;
      });
    }, 4000);

    return () => {
      client.close();
      clearInterval(cursorSweep);
    };
  }, [roomId, myAuthorId, myAuthorName]);

  // Handle Commit of New Element (e.g. after stroke finished)
  const handleCommitElement = (element: CanvasElement) => {
    pushHistory(elements);
    const updated = [...elements, element];
    setElements(updated);
    saveLocalSnapshot(roomId, updated);

    // Send operational delta over WebSocket Gateway
    socketClientRef.current?.send({
      opType: 'ELEMENT_CREATE',
      elementId: element.id,
      payload: element
    });
    setPacketsSent(p => p + 1);
  };

  // Handle In-Place Update (e.g. dragged shape or edited text)
  const handleUpdateElement = (element: CanvasElement) => {
    pushHistory(elements);
    const updated = elements.map(e => e.id === element.id ? element : e);
    setElements(updated);
    saveLocalSnapshot(roomId, updated);

    socketClientRef.current?.send({
      opType: 'ELEMENT_UPDATE',
      elementId: element.id,
      payload: element
    });
    setPacketsSent(p => p + 1);
  };

  // Handle Deletion
  const handleDeleteElement = (elementId: string) => {
    pushHistory(elements);
    const updated = elements.filter(e => e.id !== elementId);
    setElements(updated);
    saveLocalSnapshot(roomId, updated);

    socketClientRef.current?.send({
      opType: 'ELEMENT_DELETE',
      elementId,
      payload: { elementId }
    });
    setPacketsSent(p => p + 1);
  };

  // Handle Clear Canvas
  const handleConfirmClear = () => {
    pushHistory(elements);
    setElements([]);
    saveLocalSnapshot(roomId, []);
    socketClientRef.current?.send({
      opType: 'CLEAR_CANVAS'
    });
    setPacketsSent(p => p + 1);
    setIsClearModalOpen(false);
  };

  // Undo Handler
  const handleUndo = () => {
    if (undoStackRef.current.length === 0) return;
    const previous = undoStackRef.current.pop()!;
    redoStackRef.current.push([...elements]);
    setElements(previous);
    saveLocalSnapshot(roomId, previous);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(true);
  };

  // Redo Handler
  const handleRedo = () => {
    if (redoStackRef.current.length === 0) return;
    const next = redoStackRef.current.pop()!;
    undoStackRef.current.push([...elements]);
    setElements(next);
    saveLocalSnapshot(roomId, next);
    setCanUndo(true);
    setCanRedo(redoStackRef.current.length > 0);
  };

  // Cursor streaming to peers
  const handleSendCursor = (x: number, y: number, isDrawing: boolean) => {
    socketClientRef.current?.sendCursor(x, y, isDrawing);
  };

  // Payload savings feedback
  const handlePayloadMetrics = (raw: number, comp: number, savings: number) => {
    setRawBytes(prev => prev + raw);
    setCompressedBytes(prev => prev + comp);
    setSavingsPercentage(savings);
  };

  // Join Room from Lobby
  const handleJoinFromLobby = (selectedRoom: string, name: string) => {
    setMyAuthorName(name);
    setRoomId(selectedRoom);
    setIsLobbyOpen(false);

    // Update browser URL query param without full page reload
    const url = new URL(window.location.href);
    url.searchParams.set('room', selectedRoom);
    window.history.pushState({}, '', url.toString());
  };

  // Keyboard shortcut listener for tools
  useEffect(() => {
    const handleToolKey = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const key = e.key.toUpperCase();
      switch (key) {
        case 'V': setActiveTool('select'); break;
        case 'P': setActiveTool('pencil'); break;
        case 'H': setActiveTool('brush'); break;
        case 'R': setActiveTool('rectangle'); break;
        case 'C': setActiveTool('circle'); break;
        case 'L': setActiveTool('line'); break;
        case 'A': setActiveTool('arrow'); break;
        case 'S': setActiveTool('sticky'); break;
        case 'T': setActiveTool('text'); break;
        case 'E': setActiveTool('eraser'); break;
        case 'Z':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) handleRedo();
            else handleUndo();
          }
          break;
        case 'Y':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleRedo();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleToolKey);
    return () => window.removeEventListener('keydown', handleToolKey);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* Lobby Modal (if not joined a room yet) */}
      {isLobbyOpen && (
        <LobbyModal onJoinRoom={handleJoinFromLobby} initialRoomId={roomId} />
      )}

      {/* Top Header Bar */}
      <Header
        roomId={roomId || 'lobby'}
        myNodeIndex={myNodeIndex}
        myColor={myColor}
        myRole={myRole}
        peers={peers}
        connectionStatus={connectionStatus}
        latencyMs={latencyMs}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={() => setIsClearModalOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onToggleTelemetry={() => setIsTelemetryOpen(prev => !prev)}
        isTelemetryOpen={isTelemetryOpen}
      />

      {/* Main Interactive Stage */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* Floating Tool Dock */}
        <Toolbar activeTool={activeTool} onSelectTool={setActiveTool} />

        {/* Floating Properties Palette */}
        <PropertyBar
          activeTool={activeTool}
          strokeColor={strokeColor}
          setStrokeColor={setStrokeColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          fillColor={fillColor}
          setFillColor={setFillColor}
          stickyColor={stickyColor}
          setStickyColor={setStickyColor}
          fontSize={fontSize}
          setFontSize={setFontSize}
        />

        {/* 60 FPS Dual-Layer Canvas Engine */}
        <CanvasBoard
          elements={elements}
          activeTool={activeTool}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          fillColor={fillColor}
          stickyColor={stickyColor}
          fontSize={fontSize}
          myAuthorId={myAuthorId}
          myAuthorName={myAuthorName}
          remoteCursors={remoteCursors}
          onCommitElement={handleCommitElement}
          onUpdateElement={handleUpdateElement}
          onDeleteElement={handleDeleteElement}
          onSendCursor={handleSendCursor}
          onPayloadMetrics={handlePayloadMetrics}
          onFpsUpdate={setFps}
        />

        {/* Multi-User LERP Remote Cursors Layer */}
        <RemoteCursors
          cursors={remoteCursors}
          zoom={1.0}
          panOffset={{ x: 0, y: 0 }}
        />

        {/* Empirical Telemetry & Benchmark Drawer */}
        <TelemetryDrawer
          isOpen={isTelemetryOpen}
          onClose={() => setIsTelemetryOpen(false)}
          latencyMs={latencyMs}
          fps={fps}
          packetsSent={packetsSent}
          packetsReceived={packetsReceived}
          rawBytes={rawBytes}
          compressedBytes={compressedBytes}
          savingsPercentage={savingsPercentage}
          authoritativeSeq={authoritativeSeq}
          lamportClock={lamportClock}
          elementCount={elements.filter(e => !e.isDeleted).length}
          peers={peers}
          roomId={roomId}
        />
      </div>

      {/* Export Modal (PNG / Vector SVG) */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        elements={elements}
        roomId={roomId}
      />

      {/* Clear Canvas Confirmation Dialog */}
      {isClearModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl text-slate-100">
            <h3 className="text-base font-bold text-white mb-2">Clear Entire Canvas?</h3>
            <p className="text-xs text-slate-400 mb-5">
              This will erase all drawing elements, shapes, and sticky notes for everyone in room <span className="font-mono text-sky-400 font-bold">{roomId}</span>. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 text-xs font-semibold">
              <button
                onClick={() => setIsClearModalOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClear}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-colors"
              >
                Clear Canvas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
