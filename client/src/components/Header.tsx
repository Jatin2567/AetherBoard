import React, { useState } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Share2, 
  Download, 
  Activity, 
  RotateCcw, 
  RotateCw, 
  Trash2, 
  Check, 
  Copy,
  Users,
  ShieldCheck
} from 'lucide-react';
import { RoomPeer, NODE_COLORS } from '../types/protocol';
import { ConnectionStatus } from '../realtime/socketClient';

interface HeaderProps {
  roomId: string;
  myNodeIndex: number;
  myColor: string;
  myRole: string;
  peers: RoomPeer[];
  connectionStatus: ConnectionStatus;
  latencyMs: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onOpenExport: () => void;
  onToggleTelemetry: () => void;
  isTelemetryOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  roomId,
  myNodeIndex,
  myColor,
  myRole,
  peers,
  connectionStatus,
  latencyMs,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
  onOpenExport,
  onToggleTelemetry,
  isTelemetryOpen
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-14 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 flex items-center justify-between select-none z-30 relative">
      {/* Brand & Five-Dot Topology Node */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center p-1 shadow-inner relative group">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <line x1="50" y1="20" x2="25" y2="48" stroke="#38bdf8" strokeWidth="6" />
              <line x1="50" y1="20" x2="75" y2="48" stroke="#f59e0b" strokeWidth="6" />
              <line x1="25" y1="48" x2="75" y2="48" stroke="#6366f1" strokeWidth="6" />
              <line x1="25" y1="48" x2="18" y2="80" stroke="#10b981" strokeWidth="6" />
              <line x1="75" y1="48" x2="82" y2="80" stroke="#f43f5e" strokeWidth="6" />
              <circle cx="50" cy="20" r="10" fill="#38bdf8" />
              <circle cx="25" cy="48" r="9" fill="#10b981" />
              <circle cx="75" cy="48" r="9" fill="#f59e0b" />
              <circle cx="18" cy="80" r="9" fill="#6366f1" />
              <circle cx="82" cy="80" r="9" fill="#f43f5e" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white font-sans">Aether<span className="text-sky-400">Board</span></span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-400 border border-sky-800/60 font-semibold uppercase tracking-wider">v1.0</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono -mt-0.5 hidden sm:block">5-Node Concurrency • Offline-First</p>
          </div>
        </div>

        {/* Room Code Badge */}
        <div className="h-6 w-[1px] bg-slate-800 mx-1 hidden md:block"></div>
        <button 
          onClick={handleCopyLink}
          title="Click to copy invite link"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs font-mono text-slate-300 transition-all hover:border-slate-600"
        >
          <span className="text-slate-400">Room:</span>
          <span className="font-semibold text-white">{roomId}</span>
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 ml-1" /> : <Copy className="w-3.5 h-3.5 text-slate-400 ml-1" />}
        </button>
      </div>

      {/* Center: Five-Dot Cluster Visualizer & Active Peers */}
      <div className="flex items-center gap-2">
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/60 border border-slate-700/60 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            {NODE_COLORS.map((nc, idx) => {
              const isMe = idx === myNodeIndex;
              const hasPeer = isMe || peers.some(p => p.nodeIndex === idx);
              return (
                <div 
                  key={nc.id}
                  title={`${nc.name} ${isMe ? '(You)' : hasPeer ? '(Connected)' : '(Empty Slot)'}`}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-300 flex items-center justify-center ${
                    hasPeer ? 'ring-2 ring-offset-1 ring-offset-slate-900 ring-slate-600 scale-100' : 'opacity-20 scale-75'
                  }`}
                  style={{ backgroundColor: nc.hex }}
                >
                  {isMe && <div className="w-1.5 h-1.5 rounded-full bg-white shadow" />}
                </div>
              );
            })}
          </div>
          <span className="text-[11px] font-mono ml-1 font-medium text-slate-300">
            {peers.length + 1}/5 Nodes
          </span>
        </div>

        {/* Connection & Sub-50ms Latency Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/80 text-xs font-mono">
          {connectionStatus === 'connected' ? (
            <>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300 font-semibold hidden sm:inline">{latencyMs}ms</span>
              <span className="text-[10px] text-emerald-500 font-sans hidden xl:inline">(&lt;50ms OK)</span>
            </>
          ) : connectionStatus === 'connecting' ? (
            <>
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></div>
              <span className="text-amber-300">Syncing...</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-rose-300 font-medium">Offline LAN Cache</span>
            </>
          )}
        </div>
      </div>

      {/* Right: Actions (Undo/Redo, Clear, Telemetry, Export) */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <RotateCw className="w-4 h-4" />
        </button>
        <button
          onClick={onClear}
          title="Clear Board"
          className="p-1.5 rounded hover:bg-rose-950/50 hover:text-rose-400 text-slate-400 transition-colors ml-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <div className="h-5 w-[1px] bg-slate-800 mx-1"></div>

        {/* Telemetry Drawer Button */}
        <button
          onClick={onToggleTelemetry}
          title="Toggle Real-Time Concurrency & Telemetry Inspector"
          className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono transition-all ${
            isTelemetryOpen 
              ? 'bg-sky-500 text-slate-950 font-bold shadow-lg shadow-sky-500/20' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Telemetry</span>
        </button>

        {/* Export Button */}
        <button
          onClick={onOpenExport}
          title="Export Canvas (PNG / Vector SVG)"
          className="flex items-center gap-1 px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs transition-colors shadow-md shadow-sky-600/20"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
