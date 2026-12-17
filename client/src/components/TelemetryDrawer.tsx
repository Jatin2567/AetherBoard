import React, { useEffect, useState } from 'react';
import { X, Activity, Cpu, Zap, Layers, Users, Wifi } from 'lucide-react';
import { RoomPeer, NODE_COLORS } from '../types/protocol';

interface TelemetryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  latencyMs: number;
  fps: number;
  packetsSent: number;
  packetsReceived: number;
  rawBytes: number;
  compressedBytes: number;
  savingsPercentage: number;
  authoritativeSeq: number;
  lamportClock: number;
  elementCount: number;
  peers: RoomPeer[];
  myNodeIndex: number;
  online: boolean;
  roomId: string;
}

export const TelemetryDrawer: React.FC<TelemetryDrawerProps> = ({
  isOpen,
  onClose,
  latencyMs,
  fps,
  packetsSent,
  packetsReceived,
  rawBytes,
  compressedBytes,
  savingsPercentage,
  authoritativeSeq,
  lamportClock,
  elementCount,
  peers,
  myNodeIndex,
  online,
  roomId
}) => {
  const [lanInfo, setLanInfo] = useState<{ primaryIp: string; lanUrl: string | null } | null>(null);

  useEffect(() => {
    fetch('/api/lan-info')
      .then(res => res.json())
      .then(data => setLanInfo(data))
      .catch(() => setLanInfo(null));
  }, []);

  if (!isOpen) return null;

  const host = lanInfo?.lanUrl || window.location.origin;
  const statistics = [
    { label: 'Latency', icon: Zap, value: online ? latencyMs + ' ms' : '—', note: 'Target < 50 ms' },
    { label: 'Rendering', icon: Cpu, value: fps + ' fps', note: 'Target 60 fps' }
  ];

  return (
    <aside aria-label="Telemetry" className="telemetry fixed right-0 bottom-0 z-30 flex flex-col overflow-y-auto border-l border-slate-700 bg-slate-900 text-sm text-slate-300 shadow-2xl">
      <div className="sticky top-0 flex items-center justify-between border-b border-slate-700 bg-slate-900 p-4">
        <h2 className="flex min-w-0 items-center gap-2 font-bold text-white">
          <Activity size={19} className="shrink-0 text-sky-400" />
          Telemetry <span className="truncate font-normal text-slate-400">{roomId}</span>
        </h2>
        <button onClick={onClose} aria-label="Close telemetry" className="rounded-lg p-2 hover:bg-slate-800">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-6 p-5">
        <div className="grid grid-cols-2 gap-3">
          {statistics.map(({ label, icon: Icon, value, note }) => (
            <section key={label} className="rounded-xl border border-slate-700 bg-slate-800 p-3">
              <h3 className="flex items-center gap-1.5 text-xs"><Icon className="text-sky-400" size={15} />{label}</h3>
              <div className="my-1 text-xl font-bold text-white tabular-nums">{value}</div>
              <p className="text-[11px] text-slate-400">{note}</p>
            </section>
          ))}
        </div>

        <section>
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-white">
            <Users size={16} className="text-emerald-400" /> Participants
          </h3>
          {NODE_COLORS.map((node, index) => {
            const mine = index === myNodeIndex;
            const peer = peers.find(p => p.nodeIndex === index);
            return (
              <div key={node.id} className="flex items-center gap-2 border-b border-slate-800 py-2 text-[13px]">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: node.hex }} />
                <span className="shrink-0">Node {index + 1}</span>
                <span className={`ml-auto truncate ${mine || peer ? 'text-white' : 'text-slate-400'}`}>
                  {mine ? 'You' : peer?.name || 'Available'}
                </span>
              </div>
            );
          })}
        </section>
        <section>
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
            <Layers size={16} className="text-violet-400" /> Synchronisation
          </h3>
          <dl className="grid grid-cols-[1fr_auto] gap-2 text-[13px] [&_dd]:text-right [&_dd]:font-mono [&_dd]:text-white">
            <dt>Board elements</dt><dd>{elementCount}</dd>
            <dt>Server sequence</dt><dd>#{authoritativeSeq}</dd>
            <dt>Lamport clock</dt><dd>{lamportClock}</dd>
            <dt>Packets received / sent</dt><dd>{packetsReceived} / {packetsSent}</dd>
            <dt>Raw data</dt><dd>{(rawBytes / 1024).toFixed(1)} KB</dd>
            <dt>Compressed data</dt><dd>{(compressedBytes / 1024).toFixed(1)} KB</dd>
            <dt>Last stroke savings</dt><dd>{rawBytes ? savingsPercentage + '%' : '—'}</dd>
          </dl>
        </section>
        <section>
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-white">
            <Wifi size={16} className="text-sky-400" /> Local network
          </h3>
          <p className="mb-2 text-xs text-slate-400">Room link for devices on the same Wi-Fi</p>
          <p className="select-text break-all rounded-lg bg-slate-950 p-3 font-mono text-xs text-sky-300">
            {host}/?room={encodeURIComponent(roomId)}
          </p>
        </section>
      </div>
    </aside>
  );
};
