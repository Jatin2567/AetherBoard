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
}

export const TOOLS: ToolItem[] = [
  { id: 'select', label: 'Select', icon: MousePointer },
  { id: 'pencil', label: 'Pen', icon: Pencil },
  { id: 'brush', label: 'Highlighter', icon: Highlighter },
  { id: 'rectangle', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Ellipse', icon: Circle },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: MoveRight },
  { id: 'sticky', label: 'Sticky note', icon: StickyNote },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'laser', label: 'Laser pointer', icon: Sparkles },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
];

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onSelectTool, isReadOnly }) => {
  const tools = isReadOnly ? TOOLS.filter(t => t.id === 'select' || t.id === 'laser') : TOOLS;
  return (
    <div className="floating tool-dock controls" role="group" aria-label="Drawing tools">
      {tools.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onSelectTool(id)}
          aria-label={label}
          aria-pressed={activeTool === id}
          data-tool={id}
        >
          <Icon className="size-5" />
          <span className="tool-tip" aria-hidden="true">{label}</span>
        </button>
      ))}
    </div>
  );
};
