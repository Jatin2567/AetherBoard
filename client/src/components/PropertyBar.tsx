import React from 'react';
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

const FONT_SIZES = [16, 20, 26, 34];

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
  // If eraser or select is active, minimal or no property bar needed
  if (activeTool === 'eraser') return null;

  const showShapeProps = ['rectangle', 'circle'].includes(activeTool);
  const showStickyProps = activeTool === 'sticky';
  const showTextProps = activeTool === 'text';
  const showStrokeProps = ['pencil', 'brush', 'rectangle', 'circle', 'line', 'arrow'].includes(activeTool);

  return (
    <div className="fixed top-18 left-6 z-20 flex flex-col gap-3 p-3 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-xl select-none w-56 text-slate-200">
      {/* Sticky Theme Options */}
      {showStickyProps && (
        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase tracking-wider">Note Color</label>
          <div className="grid grid-cols-6 gap-1.5">
            {Object.keys(STICKY_THEMES).map((themeKey) => {
              const theme = STICKY_THEMES[themeKey];
              const isSelected = stickyColor === themeKey;
              return (
                <button
                  key={themeKey}
                  onClick={() => setStickyColor(themeKey)}
                  className={`w-7 h-7 rounded-lg border-2 transition-transform ${
                    isSelected ? 'border-sky-400 scale-110 shadow-md' : 'border-slate-700/60 hover:scale-105'
                  }`}
                  style={{ backgroundColor: theme.bg }}
                  title={themeKey}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Color Palette (for pen, shapes, text) */}
      {!showStickyProps && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">Color</label>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-slate-400">{strokeColor}</span>
              <input
                type="color"
                value={strokeColor}
                onChange={(e) => setStrokeColor(e.target.value)}
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                title="Custom Color"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {COLOR_PRESETS.map((hex) => {
              const isSelected = strokeColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  onClick={() => setStrokeColor(hex)}
                  className={`h-6 rounded-md border transition-all ${
                    isSelected ? 'border-sky-400 ring-2 ring-sky-400/40 scale-105' : 'border-slate-700/60 hover:border-slate-500'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Stroke Width Selector */}
      {showStrokeProps && (
        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase tracking-wider">Stroke Width</label>
          <div className="grid grid-cols-4 gap-1">
            {STROKE_WIDTHS.map((sw) => (
              <button
                key={sw.value}
                onClick={() => setStrokeWidth(sw.value)}
                className={`py-1 rounded-md text-xs font-mono transition-colors flex flex-col items-center gap-1 ${
                  strokeWidth === sw.value
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div 
                  className="rounded-full bg-current" 
                  style={{ width: Math.max(sw.value, 2), height: Math.max(sw.value, 2) }}
                />
                <span className="text-[10px]">{sw.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Shape Fill Selector */}
      {showShapeProps && (
        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase tracking-wider">Fill Style</label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setFillColor('transparent')}
              className={`py-1 px-2 rounded-md text-xs font-mono transition-colors ${
                fillColor === 'transparent'
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              None (Outline)
            </button>
            <button
              onClick={() => setFillColor(`${strokeColor}33`)} // 20% alpha of stroke color
              className={`py-1 px-2 rounded-md text-xs font-mono transition-colors ${
                fillColor !== 'transparent'
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Translucent
            </button>
          </div>
        </div>
      )}

      {/* Text Size Selector */}
      {showTextProps && (
        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase tracking-wider">Font Size</label>
          <div className="grid grid-cols-4 gap-1">
            {FONT_SIZES.map((sz) => (
              <button
                key={sz}
                onClick={() => setFontSize(sz)}
                className={`py-1 rounded-md text-xs font-mono transition-colors ${
                  fontSize === sz
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
