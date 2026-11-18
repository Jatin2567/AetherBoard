import React, { useEffect, useRef } from 'react';
import { RemoteCursor } from '../types/protocol';

interface RemoteCursorsProps {
  cursors: Record<string, RemoteCursor>;
  zoom: number;
  panOffset: { x: number; y: number };
}

export const RemoteCursors: React.FC<RemoteCursorsProps> = ({ cursors, zoom, panOffset }) => {
  const animatedPositions = useRef<Record<string, { x: number; y: number }>>({});
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  // 60 FPS LERP (Linear Interpolation) Animation Loop
  useEffect(() => {
    let animId: number;

    const lerp = (start: number, end: number, factor: number) => {
      return start + (end - start) * factor;
    };

    const tick = () => {
      let needsRerender = false;

      for (const [id, cursor] of Object.entries(cursors)) {
        if (!animatedPositions.current[id]) {
          animatedPositions.current[id] = { x: cursor.targetX, y: cursor.targetY };
        }

        const current = animatedPositions.current[id];
        const nextX = lerp(current.x, cursor.targetX, 0.28);
        const nextY = lerp(current.y, cursor.targetY, 0.28);

        if (Math.abs(nextX - current.x) > 0.1 || Math.abs(nextY - current.y) > 0.1) {
          current.x = nextX;
          current.y = nextY;
          needsRerender = true;
        }
      }

      if (needsRerender) {
        forceUpdate();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [cursors]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {Object.entries(cursors).map(([id, cursor]) => {
        const pos = animatedPositions.current[id] || { x: cursor.targetX, y: cursor.targetY };
        // Transform canvas coordinate into screen space
        const screenX = pos.x * zoom + panOffset.x;
        const screenY = pos.y * zoom + panOffset.y;

        return (
          <div
            key={id}
            className="absolute top-0 left-0 transition-opacity duration-300 will-change-transform"
            style={{
              transform: `translate3d(${screenX}px, ${screenY}px, 0)`,
            }}
          >
            {/* Smooth SVG Cursor Pointer */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-md"
              style={{ color: cursor.color }}
            >
              <path
                d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
                fill="currentColor"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </svg>

            {/* Name & Attribution Badge */}
            <div
              className="absolute left-4 top-3 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-white shadow-lg whitespace-nowrap flex items-center gap-1 border border-white/20"
              style={{ backgroundColor: cursor.color }}
            >
              <span>{cursor.userName || 'Peer'}</span>
              {cursor.isDrawing && (
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping ml-0.5" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
