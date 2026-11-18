import React, { useState } from 'react';
import { X, Image as ImageIcon, Code, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CanvasElement } from '../types/protocol';
import { exportToSvg, downloadFile } from '../canvas/svgExporter';
import { renderElement } from '../canvas/renderer';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  elements: CanvasElement[];
  roomId: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, elements, roomId }) => {
  const [format, setFormat] = useState<'png' | 'svg'>('png');
  const [bgType, setBgType] = useState<'dark' | 'white' | 'transparent'>('dark');

  if (!isOpen) return null;

  const handleExport = () => {
    const active = elements.filter(el => !el.isDeleted);
    const filename = `aetherboard-${roomId}-${Date.now()}`;

    if (format === 'svg') {
      const svgStr = exportToSvg(active, 1920, 1080);
      downloadFile(svgStr, `${filename}.svg`, 'image/svg+xml');
    } else {
      // High-Res 2X Raster PNG export
      const offscreen = document.createElement('canvas');
      const scale = 2; // 2x Retina resolution
      offscreen.width = 1920 * scale;
      offscreen.height = 1080 * scale;
      const ctx = offscreen.getContext('2d');

      if (ctx) {
        ctx.scale(scale, scale);

        // Fill background
        if (bgType === 'dark') {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, 1920, 1080);
        } else if (bgType === 'white') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 1920, 1080);
        }

        // Render all elements
        for (const el of active) {
          renderElement(ctx, el);
        }

        offscreen.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        }, 'image/png');
      }
    }

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    } catch (e) {
      // Ignored if canvas-confetti isn't available
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base text-white">Export Whiteboard</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-4 text-xs font-sans">
          {/* Format Selection */}
          <div>
            <label className="text-slate-400 font-mono block mb-2 uppercase tracking-wider text-[11px]">Format</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFormat('png')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                  format === 'png'
                    ? 'border-sky-400 bg-sky-950/40 text-sky-300 font-semibold shadow-md'
                    : 'border-slate-800 bg-slate-800/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <ImageIcon className="w-6 h-6 text-sky-400" />
                <span>Raster Image (PNG)</span>
                <span className="text-[10px] text-slate-500 font-mono">High-Res 2X Bitmap</span>
              </button>

              <button
                onClick={() => setFormat('svg')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                  format === 'svg'
                    ? 'border-sky-400 bg-sky-950/40 text-sky-300 font-semibold shadow-md'
                    : 'border-slate-800 bg-slate-800/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Code className="w-6 h-6 text-purple-400" />
                <span>Vector Graphic (SVG)</span>
                <span className="text-[10px] text-slate-500 font-mono">Infinitely Scalable</span>
              </button>
            </div>
          </div>

          {/* Background Style */}
          <div>
            <label className="text-slate-400 font-mono block mb-2 uppercase tracking-wider text-[11px]">Background Canvas</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setBgType('dark')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  bgType === 'dark' ? 'border-sky-400 bg-slate-800 text-sky-300 font-bold' : 'border-slate-800 bg-slate-900/60 text-slate-400'
                }`}
              >
                Dark Theme
              </button>
              <button
                onClick={() => setBgType('white')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  bgType === 'white' ? 'border-sky-400 bg-slate-800 text-sky-300 font-bold' : 'border-slate-800 bg-slate-900/60 text-slate-400'
                }`}
              >
                Pure White
              </button>
              <button
                onClick={() => setBgType('transparent')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  bgType === 'transparent' ? 'border-sky-400 bg-slate-800 text-sky-300 font-bold' : 'border-slate-800 bg-slate-900/60 text-slate-400'
                }`}
              >
                Transparent
              </button>
            </div>
          </div>

          {/* Active elements count summary */}
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-slate-400 font-mono text-[11px] flex justify-between">
            <span>Committed Primitives:</span>
            <span className="text-white font-bold">{elements.filter(e => !e.isDeleted).length} elements</span>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-sky-500/20"
          >
            Download {format.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
};
