import React, { useState } from 'react';
import { Sparkles, ArrowRight, HardDrive, Wifi, Users, Shield } from 'lucide-react';

interface LobbyModalProps {
  onJoinRoom: (roomId: string, userName: string) => void;
  initialRoomId?: string;
}

export const LobbyModal: React.FC<LobbyModalProps> = ({ onJoinRoom, initialRoomId }) => {
  const [userName, setUserName] = useState('');
  const [roomId, setRoomId] = useState(initialRoomId || '');
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');

  const generateMnemonicRoom = () => {
    const prefixes = ['classroom', 'lab', 'arch', 'design', 'team', 'collab'];
    const num = Math.floor(100 + Math.random() * 900);
    return `${prefixes[Math.floor(Math.random() * prefixes.length)]}-${num}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUser = userName.trim() || `User-${Math.floor(1000 + Math.random() * 9000)}`;
    const finalRoom = (activeTab === 'create' ? (roomId.trim() || generateMnemonicRoom()) : roomId.trim()) || 'main-room';
    onJoinRoom(finalRoom, finalUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-8 shadow-2xl text-slate-100 relative overflow-hidden">
        {/* Glow ambient accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand header */}
        <div className="flex items-center gap-3 mb-6 relative">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center p-2 shadow-inner">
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
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Aether<span className="text-sky-400">Board</span></h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800 font-bold uppercase tracking-wider">v1.0</span>
            </div>
            <p className="text-xs text-slate-400">Concurrent Real-Time Whiteboard System</p>
          </div>
        </div>

        {/* Highlights Banner */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-800/40 border border-slate-800 text-[11px] mb-6">
          <div className="flex flex-col items-center text-center p-1">
            <Wifi className="w-4 h-4 text-emerald-400 mb-1" />
            <span className="font-semibold text-slate-200">&lt;50ms Sync</span>
            <span className="text-[10px] text-slate-500">RFC 6455 WebSockets</span>
          </div>
          <div className="flex flex-col items-center text-center p-1 border-x border-slate-800">
            <Sparkles className="w-4 h-4 text-sky-400 mb-1" />
            <span className="font-semibold text-slate-200">60 FPS Canvas</span>
            <span className="text-[10px] text-slate-500">Dual-Buffer Engine</span>
          </div>
          <div className="flex flex-col items-center text-center p-1">
            <HardDrive className="w-4 h-4 text-purple-400 mb-1" />
            <span className="font-semibold text-slate-200">Offline-First</span>
            <span className="text-[10px] text-slate-500">Classroom LAN Mode</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-slate-300 font-sans text-xs font-semibold block mb-1.5">
              Your Display Name
            </label>
            <input
              type="text"
              placeholder="e.g. Jatin, Manasvi, Deepshika, Alex..."
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
              autoFocus
            />
          </div>

          <div>
            <div className="flex gap-2 p-1 bg-slate-800/80 rounded-xl mb-3">
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'create' ? 'bg-sky-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Room
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('join')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'join' ? 'bg-sky-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Join with Code
              </button>
            </div>

            {activeTab === 'join' ? (
              <div>
                <label className="text-slate-300 font-sans text-xs font-semibold block mb-1.5">
                  Enter Room Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. classroom-101"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
              </div>
            ) : (
              <div>
                <label className="text-slate-300 font-sans text-xs font-semibold block mb-1.5">
                  Room Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Leave blank for auto-generated room"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-all shadow-xl shadow-sky-500/20 flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>{activeTab === 'create' ? 'Launch Collaborative Whiteboard' : 'Enter Whiteboard Room'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </form>

        <p className="text-[11px] text-center text-slate-500 mt-5 font-mono">
          Major Project-1 • IILM University Gurugram • CSE Dept
        </p>
      </div>
    </div>
  );
};
