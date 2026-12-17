import React, { useState } from 'react';
import {
  Wifi, WifiOff, Share2, Download, Activity, Undo2, Redo2, Trash2,
  Check, Copy, Eye, Sun, Moon, Presentation, ChevronDown, LoaderCircle
} from 'lucide-react';
import { Brand } from './Brand';
import { RoomPeer, NODE_COLORS, CanvasTheme } from '../types/protocol';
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
  theme: CanvasTheme;
  onChangeTheme: (theme: CanvasTheme) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onOpenExport: () => void;
  onOpenShare: () => void;
  onToggleTelemetry: () => void;
  isTelemetryOpen: boolean;
}

const themes = [
  { id: 'dark', name: 'Dark', icon: Moon },
  { id: 'white', name: 'White', icon: Sun },
  { id: 'chalkboard', name: 'Chalk', icon: Presentation }
] as const;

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
  theme,
  onChangeTheme,
  onUndo,
  onRedo,
  onClear,
  onOpenExport,
  onOpenShare,
  onToggleTelemetry,
  isTelemetryOpen
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // HTTP classroom hosts may have no Clipboard API. Offer the selectable links.
      onOpenShare();
    }
  };

  const isReadOnly = myRole === 'viewer';
  const ThemeIcon = themes.find(item => item.id === theme)!.icon;
  const online = connectionStatus === 'connected';
  const connecting = connectionStatus === 'connecting';
  const status = online ? `${latencyMs} ms` : connecting ? 'Connecting' : 'Offline';
  const StatusIcon = online ? Wifi : connecting ? LoaderCircle : WifiOff;

  return (
    <>
      <header className="board-header">
        <div className="flex min-w-0 items-center gap-2 md:gap-4">
          <Brand />
          <span className="hidden h-6 w-px shrink-0 bg-slate-700 sm:block" />
          <button
            className="room-link flex min-w-0 items-center gap-2 rounded-lg text-[13px] font-semibold"
            onClick={handleCopyLink}
            aria-label={copied ? 'Link copied' : `Copy invite link for ${roomId}`}
            title={copied ? 'Copied' : `Copy link for ${roomId}`}
          >
            <span className="truncate">{roomId}</span>
            {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} className="text-slate-400" />}
          </button>
          {isReadOnly && (
            <span className="flex items-center gap-1 text-xs text-amber-300" title="View only">
              <Eye size={16} /><span className="hidden lg:block">View only</span>
            </span>
          )}
        </div>

        <div className="theme-switch" role="group" aria-label="Canvas theme">
          {themes.map(({ id, name, icon: Icon }) => (
            <button key={id} onClick={() => onChangeTheme(id)} aria-pressed={theme === id}>
              <Icon size={15} />{name}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="presence" title={`${peers.length + 1} of 5 participants`}>
            <div className="flex items-center gap-1.5">
              {NODE_COLORS.map((node, index) => {
                const mine = index === myNodeIndex;
                const peer = peers.find(p => p.nodeIndex === index);
                return (
                  <span
                    key={node.id}
                    title={`${node.name} · ${mine ? 'You' : peer?.name || 'Available'}`}
                    className={mine ? 'my-dot' : ''}
                    style={{ color: mine ? myColor : node.hex, opacity: mine || peer ? 1 : 0.38 }}
                  />
                );
              })}
            </div>
            <span className="text-xs font-medium text-slate-300">{peers.length + 1}/5</span>
          </div>

          <label className="compact-theme relative items-center gap-1" title="Canvas theme">
            <ThemeIcon size={17} /><ChevronDown size={12} />
            <select
              aria-label="Canvas theme"
              className="absolute inset-0 w-full cursor-pointer opacity-0"
              value={theme}
              onChange={e => onChangeTheme(e.target.value as CanvasTheme)}
            >
              {themes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>

          <button
            onClick={onToggleTelemetry}
            aria-expanded={isTelemetryOpen}
            aria-label={`Telemetry, ${status}`}
            title={`Telemetry · ${status}`}
            className="action telemetry-action"
          >
            <StatusIcon size={17} className={online ? 'text-emerald-400' : connecting ? 'animate-spin' : 'text-amber-300'} />
            <span className="hidden tabular-nums lg:block">{status}</span>
            <Activity size={16} className="hidden text-slate-400 xl:block" />
          </button>
          <span className="mx-1 hidden h-6 w-px bg-slate-700 sm:block" />
          <button onClick={onOpenExport} className="action secondary" title="Export PNG or SVG" aria-label="Export">
            <Download size={17} /><span className="hidden md:inline">Export</span>
          </button>
          <button onClick={onOpenShare} className="action primary" title="Share link or QR code" aria-label="Share">
            <Share2 size={16} /><span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </header>

      {!isReadOnly && (
        <div className="floating history controls" role="group" aria-label="Board history">
          <button onClick={onUndo} disabled={!canUndo} aria-label="Undo" title="Undo"><Undo2 /></button>
          <button onClick={onRedo} disabled={!canRedo} aria-label="Redo" title="Redo"><Redo2 /></button>
          <span className="rule" />
          <button onClick={onClear} className="danger" aria-label="Clear board" title="Clear board"><Trash2 /></button>
        </div>
      )}
    </>
  );
};
