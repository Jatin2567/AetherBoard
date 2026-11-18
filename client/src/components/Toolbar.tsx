import React from 'react';
import { 
  MousePointer, 
  Pencil, 
  Highlighter, 
  Square, 
  Circle, 
  Minus, 
  MoveRight, 
  StickyNote, 
  Type, 
  Eraser,
  Sparkles
} from 'lucide-react';
import { ToolType } from '../types/protocol';

interface ToolbarProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  isReadOnly?: boolean;
}

interface ToolItem {
  id: ToolType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut: string;
}

const TOOLS: ToolItem[] = [
  { id: 'select', label: 'Select / Move', icon: MousePointer, shortcut: 'V' },
  { id: 'pencil', label: 'Freehand Pen (Spline)', icon: Pencil, shortcut: 'P' },
  { id: 'brush', label: 'Highlighter', icon: Highlighter, shortcut: 'H' },
  { id: 'rectangle', label: 'Rectangle', icon: Square, shortcut: 'R' },
  { id: 'circle', label: 'Circle / Ellipse', icon: Circle, shortcut: 'C' },
  { id: 'line', label: 'Straight Line', icon: Minus, shortcut: 'L' },
  { id: 'arrow', label: 'Vector Arrow', icon: MoveRight, shortcut: 'A' },
  { id: 'sticky', label: 'Sticky Note', icon: StickyNote, shortcut: 'S' },
  { id: 'text', label: 'Typography Text', icon: Type, shortcut: 'T' },
  { id: 'laser', label: 'Laser Pointer (Fading)', icon: Sparkles, shortcut: 'X' },
  { id: 'eraser', label: 'Eraser', icon: Eraser, shortcut: 'E' },
];

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onSelectTool, isReadOnly }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 p-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/50 select-none">
      {TOOLS.map((t) => {
        const Icon = t.icon;
        const isActive = activeTool === t.id;
        const disabled = isReadOnly && t.id !== 'select' && t.id !== 'laser';

        return (
          <button
            key={t.id}
            disabled={disabled}
            onClick={() => onSelectTool(t.id)}
            title={`${t.label} (${t.shortcut}) ${disabled ? '- Disabled in Read-Only Mode' : ''}`}
            className={`relative group flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 ${
              disabled 
                ? 'opacity-25 cursor-not-allowed text-slate-600'
                : isActive
                ? 'bg-sky-500 text-slate-950 font-bold shadow-lg shadow-sky-500/25 scale-105'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Icon className="w-5 h-5" />
            
            {/* Tooltip on hover */}
            <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-150 origin-bottom pointer-events-none px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-sans text-slate-200 whitespace-nowrap shadow-xl">
              <span>{t.label}</span>
              <span className="ml-1.5 text-slate-400 font-mono text-[9px] bg-slate-700/60 px-1 py-0.5 rounded">{t.shortcut}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
