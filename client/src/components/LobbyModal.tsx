import React, { useState } from 'react';
import { ArrowRight, Users, Wifi, Plus, LogIn } from 'lucide-react';
import { Brand } from './Brand';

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

  const joining = activeTab === 'join';
  return (
    <main className="lobby">
      <div className="lobby-frame">
        <section className="entry">
          <Brand />
          <h1>{joining ? 'Join a whiteboard' : 'Start a whiteboard'}</h1>
          <p className="text-sm leading-6 text-slate-400">
            {joining ? 'Use the room code shared by your host.' : 'Draw together on the same Wi-Fi, even offline.'}
          </p>
          <form onSubmit={handleSubmit}>
            <div className="choices" role="group" aria-label="Room options">
              <button type="button" onClick={() => setActiveTab('create')} aria-pressed={!joining}>
                <Plus size={16} />Create room
              </button>
              <button type="button" onClick={() => setActiveTab('join')} aria-pressed={joining}>
                <LogIn size={16} />Join room
              </button>
            </div>
            <div>
              <label htmlFor="display-name">Display name</label>
              <input id="display-name" placeholder="Your name" autoComplete="nickname"
                value={userName} onChange={e => setUserName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="room">
                {joining ? 'Room code' : 'Room name'}
                {!joining && <span className="ml-2 font-normal text-slate-400">Optional</span>}
              </label>
              <input id="room" placeholder={joining ? 'e.g. lab-900' : 'Leave blank to generate a code'}
                autoCapitalize="none" autoComplete="off" spellCheck={false}
                required={joining} pattern={joining ? '.*\\S.*' : undefined}
                value={roomId} onChange={e => setRoomId(e.target.value)} />
            </div>
            <button type="submit" className="action primary">
              {joining ? 'Join whiteboard' : 'Create whiteboard'} <ArrowRight size={18} />
            </button>
          </form>
        </section>

        <aside className="example-board" aria-label="Example whiteboard">
          <img src="/plan.svg" width="500" height="440" alt="Three connected sticky notes show a team planning a science fair." />
          <div className="example-caption">
            <span><Users size={16} />Up to 5 people</span>
            <span><Wifi size={16} />Local network</span>
          </div>
        </aside>
      </div>
    </main>
  );
};
