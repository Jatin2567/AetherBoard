import React, { useState } from 'react';
import { Check, ChevronDown, Pipette } from 'lucide-react';
import { TOOLS } from './Toolbar';
import { ToolType } from '../types/protocol';
import { STICKY_THEMES } from '../canvas/renderer';

interface PropertyBarProps {
  activeTool: ToolType;
  strokeColor: string;
  setStrokeColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  fillColor: string;
  setFillColor: (color: string) => void;
  stickyColor: string;
  setStickyColor: (color: string) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
}

const COLOR_PRESETS = [
  '#f8fafc', // White / Slate 50
  '#38bdf8', // Sky 400
  '#10b981', // Emerald 500
  '#f59e0b', // Amber 500
  '#f43f5e', // Rose 500
  '#a855f7', // Purple 500
  '#e11d48', // Red 600
  '#64748b', // Slate 500
];

const STROKE_WIDTHS = [
  { label: 'Fine', value: 2 },
  { label: 'Normal', value: 4 },
  { label: 'Thick', value: 8 },
  { label: 'Heavy', value: 14 },
];

const FONT_SIZES = [16, 20, 22, 26, 34];

export const PropertyBar: React.FC<PropertyBarProps> = ({
  activeTool,
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  fillColor,
  setFillColor,
  stickyColor,
  setStickyColor,
  fontSize,
  setFontSize
}) => {
  const [expanded, setExpanded] = useState(() =>
    window.matchMedia('(min-width: 960px) and (min-height: 580px)').matches
  );
  if (['eraser', 'select', 'laser'].includes(activeTool)) return null;

  const { icon: Icon, label } = TOOLS.find(tool => tool.id === activeTool)!;
  const isShape = activeTool === 'rectangle' || activeTool === 'circle';
  const isNote = activeTool === 'sticky';
  const isText = activeTool === 'text';
  const color = isNote ? STICKY_THEMES[stickyColor].bg : strokeColor;

  return (
    <aside className="floating properties" aria-label="Tool settings">
      <button className="property-toggle" aria-expanded={expanded}
        aria-label={`${label} settings`} onClick={() => setExpanded(!expanded)}>
        <Icon className="size-[17px] text-sky-400" />
        {label}
        {!expanded && <span className="size-3.5 rounded-full" style={{ background: color }} />}
        <ChevronDown size={16} className={`ml-auto text-slate-400 ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="property-body">
          <section>
            <div className="setting-label">
              <span>{isNote ? 'Note colour' : 'Colour'}</span>
              {!isNote && (
                <label className="relative flex items-center gap-1.5 font-mono text-[11px] text-slate-300" title="Custom colour">
                  {strokeColor.toUpperCase()} <Pipette size={14} />
                  <input
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label="Custom colour"
                    type="color"
                    value={strokeColor}
                    onChange={e => setStrokeColor(e.target.value)}
                  />
                </label>
              )}
            </div>
            <div className={`grid gap-2.5 ${isNote ? 'grid-cols-3' : 'grid-cols-4'}`}>
              {(isNote ? Object.keys(STICKY_THEMES) : COLOR_PRESETS).map(key => {
                const hex = isNote ? STICKY_THEMES[key].bg : key;
                const selected = color.toLowerCase() === hex;
                return (
                  <button
                    key={key}
                    title={key}
                    aria-label={`Colour ${key}`}
                    aria-pressed={selected}
                    onClick={() => isNote ? setStickyColor(key) : setStrokeColor(key)}
                    className="swatch"
                    style={{ backgroundColor: hex }}
                  >
                    {selected && <Check size={16} strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </section>
          {!isNote && !isText && (
            <section>
              <div className="setting-label">Stroke width <span>{strokeWidth} px</span></div>
              <div className="choices">
                {STROKE_WIDTHS.map(({ label, value }) => (
                  <button
                    key={value}
                    aria-pressed={strokeWidth === value}
                    aria-label={`${label}, ${value} px`}
                    title={`${label} · ${value} px`}
                    onClick={() => setStrokeWidth(value)}
                  >
                    <span className="w-5 rounded-full bg-current" style={{ height: value }} />
                  </button>
                ))}
              </div>
            </section>
          )}
          {isShape && (
            <section>
              <div className="setting-label">Fill</div>
              <div className="choices">
                <button aria-pressed={fillColor === 'transparent'} onClick={() => setFillColor('transparent')}>Outline</button>
                <button aria-pressed={fillColor !== 'transparent'} onClick={() => setFillColor(`${strokeColor}33`)}>Translucent</button>
              </div>
            </section>
          )}
          {isText && (
            <section>
              <div className="setting-label">Text size <span>{fontSize} px</span></div>
              <div className="choices">
                {FONT_SIZES.map(size => (
                  <button key={size} onClick={() => setFontSize(size)} aria-pressed={fontSize === size}>
                    {size}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </aside>
  );
};
