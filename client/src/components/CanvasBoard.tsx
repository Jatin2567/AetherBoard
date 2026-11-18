import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  CanvasElement, 
  ToolType, 
  Point, 
  RemoteCursor, 
  DeltaMessage 
} from '../types/protocol';
import { renderElement, getElementBoundingBox, isPointInElement } from '../canvas/renderer';
import { decimatePoints, encodeDeltaCoordinates, computePayloadSavings } from '../canvas/compression';
import { drawSpline } from '../canvas/spline';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface CanvasBoardProps {
  elements: CanvasElement[];
  activeTool: ToolType;
  strokeColor: string;
  strokeWidth: number;
  fillColor: string;
  stickyColor: string;
  fontSize: number;
  myAuthorId: string;
  myAuthorName: string;
  remoteCursors: Record<string, RemoteCursor>;
  onCommitElement: (element: CanvasElement) => void;
  onUpdateElement: (element: CanvasElement) => void;
  onDeleteElement: (elementId: string) => void;
  onSendCursor: (x: number, y: number, isDrawing: boolean) => void;
  onPayloadMetrics: (rawBytes: number, compressedBytes: number, savings: number) => void;
  onFpsUpdate: (fps: number) => void;
}

export const CanvasBoard: React.FC<CanvasBoardProps> = ({
  elements,
  activeTool,
  strokeColor,
  strokeWidth,
  fillColor,
  stickyColor,
  fontSize,
  myAuthorId,
  myAuthorName,
  remoteCursors,
  onCommitElement,
  onUpdateElement,
  onDeleteElement,
  onSendCursor,
  onPayloadMetrics,
  onFpsUpdate
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  // Pan and Zoom Camera State
  const [zoom, setZoom] = useState(1.0);
  const [panOffset, setPanOffset] = useState<Point>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<Point>({ x: 0, y: 0 });

  // Active Drawing / Selection Interaction State
  const isInteractingRef = useRef(false);
  const strokePointsRef = useRef<Point[]>([]);
  const startPointRef = useRef<Point>({ x: 0, y: 0 });
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });

  // In-Place Text / Sticky Note Editor
  const [editingElement, setEditingElement] = useState<{ id: string; x: number; y: number; text: string; isSticky: boolean } | null>(null);

  // Spacebar panning state
  const isSpacePressedRef = useRef(false);

  // Throttle cursor broadcasts
  const lastCursorEmitRef = useRef(0);

  // Convert Screen Coordinates (px) to Canvas Virtual Space
  const screenToCanvas = useCallback((screenX: number, screenY: number): Point => {
    return {
      x: (screenX - panOffset.x) / zoom,
      y: (screenY - panOffset.y) / zoom
    };
  }, [panOffset, zoom]);

  // Convert Canvas Virtual Space to Screen Coordinates (px)
  const canvasToScreen = useCallback((canvasX: number, canvasY: number): Point => {
    return {
      x: canvasX * zoom + panOffset.x,
      y: canvasY * zoom + panOffset.y
    };
  }, [panOffset, zoom]);

  // Handle Resize and Retina Scaling
  const updateCanvasDimensions = useCallback(() => {
    const container = containerRef.current;
    const baseCanvas = baseCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!container || !baseCanvas || !overlayCanvas) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    baseCanvas.width = width * dpr;
    baseCanvas.height = height * dpr;
    baseCanvas.style.width = `${width}px`;
    baseCanvas.style.height = `${height}px`;

    overlayCanvas.width = width * dpr;
    overlayCanvas.height = height * dpr;
    overlayCanvas.style.width = `${width}px`;
    overlayCanvas.style.height = `${height}px`;

    // Redraw base scene graph
    drawBaseCanvas();
  }, []);

  useEffect(() => {
    updateCanvasDimensions();
    window.addEventListener('resize', updateCanvasDimensions);
    return () => window.removeEventListener('resize', updateCanvasDimensions);
  }, [updateCanvasDimensions]);

  // 60 FPS Canvas Base Layer Renderer
  const drawBaseCanvas = useCallback(() => {
    const canvas = baseCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Camera Transform
    ctx.scale(dpr, dpr);
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    // Draw Subtle Grid Pattern
    drawGrid(ctx, canvas.width / dpr, canvas.height / dpr, panOffset, zoom);

    // Render Scene Graph Elements
    for (const el of elements) {
      if (!el.isDeleted) {
        renderElement(ctx, el);
      }
    }

    // Render Selection Box if an element is selected
    if (selectedElementId) {
      const selectedEl = elements.find(e => e.id === selectedElementId && !e.isDeleted);
      if (selectedEl) {
        const box = getElementBoundingBox(selectedEl);
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5 / zoom;
        ctx.setLineDash([4 / zoom, 4 / zoom]);
        ctx.strokeRect(box.minX, box.minY, box.width, box.height);

        // Selection Corner Handles
        ctx.setLineDash([]);
        ctx.fillStyle = '#38bdf8';
        const handleSize = 6 / zoom;
        const corners = [
          { x: box.minX, y: box.minY },
          { x: box.maxX, y: box.minY },
          { x: box.minX, y: box.maxY },
          { x: box.maxX, y: box.maxY },
        ];
        for (const c of corners) {
          ctx.fillRect(c.x - handleSize / 2, c.y - handleSize / 2, handleSize, handleSize);
        }
        ctx.restore();
      }
    }
  }, [elements, panOffset, zoom, selectedElementId]);

  useEffect(() => {
    drawBaseCanvas();
  }, [drawBaseCanvas]);

  // Background Subtle Grid Pattern
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number, offset: Point, z: number) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1 / z;
    const gridSize = 40;

    const startX = Math.floor(-offset.x / z / gridSize) * gridSize;
    const endX = startX + (width / z) + gridSize * 2;
    const startY = Math.floor(-offset.y / z / gridSize) * gridSize;
    const endY = startY + (height / z) + gridSize * 2;

    ctx.beginPath();
    for (let x = startX; x <= endX; x += gridSize) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += gridSize) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  // FPS Counter Loop
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animId: number;

    const loop = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        onFpsUpdate(Math.min(60, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [onFpsUpdate]);

  // Keyboard Shortcuts (Delete, Space for pan)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingElement) return; // Ignore if typing in text box

      if (e.code === 'Space') {
        isSpacePressedRef.current = true;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId) {
        onDeleteElement(selectedElementId);
        setSelectedElementId(null);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        isSpacePressedRef.current = false;
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedElementId, onDeleteElement, editingElement]);

  // Pointer Event Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editingElement) return;

    // Check if Middle Mouse Button or Spacebar is held for Panning
    if (e.button === 1 || isSpacePressedRef.current) {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
      return;
    }

    if (e.button !== 0) return; // Only primary button for drawing/selecting

    const rect = overlayCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    const canvasPt = screenToCanvas(screenX, screenY);

    isInteractingRef.current = true;
    startPointRef.current = canvasPt;

    // Select Tool Interaction
    if (activeTool === 'select') {
      // Find top-most element under pointer
      const hit = [...elements].reverse().find(el => !el.isDeleted && isPointInElement(canvasPt, el));
      if (hit) {
        setSelectedElementId(hit.id);
        setDragOffset({ x: canvasPt.x - hit.x, y: canvasPt.y - hit.y });
      } else {
        setSelectedElementId(null);
      }
      return;
    }

    // Eraser Tool Interaction
    if (activeTool === 'eraser') {
      const hit = [...elements].reverse().find(el => !el.isDeleted && isPointInElement(canvasPt, el));
      if (hit) {
        onDeleteElement(hit.id);
      }
      return;
    }

    // Sticky Note Placement
    if (activeTool === 'sticky') {
      const newEl: CanvasElement = {
        id: `sticky-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: 'sticky',
        x: canvasPt.x - 90,
        y: canvasPt.y - 90,
        width: 180,
        height: 180,
        text: 'New Note\nDouble-click to edit',
        strokeColor: '#fde047',
        stickyColor: stickyColor || 'yellow',
        strokeWidth: 2,
        fontSize: 15,
        authorId: myAuthorId,
        authorName: myAuthorName,
        lamportTs: 1,
        updatedAt: Date.now()
      };
      onCommitElement(newEl);
      isInteractingRef.current = false;
      return;
    }

    // Text Placement
    if (activeTool === 'text') {
      setEditingElement({
        id: `text-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        x: canvasPt.x,
        y: canvasPt.y,
        text: '',
        isSticky: false
      });
      isInteractingRef.current = false;
      return;
    }

    // Freehand Drawing Tools (Pencil, Brush)
    if (activeTool === 'pencil' || activeTool === 'brush') {
      strokePointsRef.current = [canvasPt];
      return;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = overlayCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    const canvasPt = screenToCanvas(screenX, screenY);

    // Broadcast cursor position to peers (throttled ~30ms)
    const now = performance.now();
    if (now - lastCursorEmitRef.current > 30) {
      onSendCursor(canvasPt.x, canvasPt.y, isInteractingRef.current);
      lastCursorEmitRef.current = now;
    }

    // Pan canvas if panning
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStartRef.current.x,
        y: e.clientY - panStartRef.current.y
      });
      return;
    }

    if (!isInteractingRef.current) return;

    // Drag selected element in 'select' mode
    if (activeTool === 'select' && selectedElementId) {
      const selectedEl = elements.find(el => el.id === selectedElementId);
      if (selectedEl) {
        const newX = canvasPt.x - dragOffset.x;
        const newY = canvasPt.y - dragOffset.y;
        onUpdateElement({
          ...selectedEl,
          x: newX,
          y: newY,
          updatedAt: Date.now()
        });
      }
      return;
    }

    // Continuous eraser drag
    if (activeTool === 'eraser') {
      const hit = [...elements].reverse().find(el => !el.isDeleted && isPointInElement(canvasPt, el));
      if (hit) {
        onDeleteElement(hit.id);
      }
      return;
    }

    // Freehand Stroke Sampling & Epsilon Filtering
    if (activeTool === 'pencil' || activeTool === 'brush') {
      strokePointsRef.current.push(canvasPt);
      // Fast Scratchpad Preview Render
      drawScratchpadStroke();
      return;
    }

    // Shape Drawing Preview (Rectangle, Circle, Line, Arrow)
    if (['rectangle', 'circle', 'line', 'arrow'].includes(activeTool)) {
      drawScratchpadShape(canvasPt);
      return;
    }
  };

  const handlePointerUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isInteractingRef.current) return;
    isInteractingRef.current = false;

    // Finalize Freehand Pencil / Brush Stroke
    if (activeTool === 'pencil' || activeTool === 'brush') {
      if (strokePointsRef.current.length > 0) {
        // Step 1: Epsilon decimation
        const decimated = decimatePoints(strokePointsRef.current, 2.5);
        // Step 2: Delta coordinate encoding
        const deltaCoords = encodeDeltaCoordinates(decimated);
        // Step 3: Compute telemetry savings
        const savings = computePayloadSavings(decimated);
        onPayloadMetrics(savings.rawBytes, savings.compressedBytes, savings.percentageSaved);

        const newEl: CanvasElement = {
          id: `stroke-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type: activeTool,
          x: decimated[0].x,
          y: decimated[0].y,
          points: decimated,
          deltaPoints: deltaCoords,
          strokeColor,
          strokeWidth,
          opacity: activeTool === 'brush' ? 0.35 : 1.0,
          authorId: myAuthorId,
          authorName: myAuthorName,
          lamportTs: 1,
          updatedAt: Date.now()
        };

        onCommitElement(newEl);
      }

      strokePointsRef.current = [];
      clearOverlayCanvas();
      return;
    }

    // Finalize Geometric Shapes
    if (['rectangle', 'circle', 'line', 'arrow'].includes(activeTool)) {
      const start = startPointRef.current;
      const lastPoint = strokePointsRef.current[strokePointsRef.current.length - 1] || start;
      const w = lastPoint.x - start.x;
      const h = lastPoint.y - start.y;

      if (Math.abs(w) > 4 || Math.abs(h) > 4) {
        const newEl: CanvasElement = {
          id: `shape-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type: activeTool as any,
          x: start.x,
          y: start.y,
          width: w,
          height: h,
          strokeColor,
          fillColor: fillColor || 'transparent',
          strokeWidth,
          authorId: myAuthorId,
          authorName: myAuthorName,
          lamportTs: 1,
          updatedAt: Date.now()
        };
        onCommitElement(newEl);
      }

      clearOverlayCanvas();
      return;
    }
  };

  // Scratchpad Overlay Renders (Active Stroke)
  const drawScratchpadStroke = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.scale(dpr, dpr);
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = activeTool === 'brush' ? strokeWidth * 3.5 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = activeTool === 'brush' ? 0.35 : 1.0;

    drawSpline(ctx, strokePointsRef.current);
  };

  // Scratchpad Shape Preview
  const drawScratchpadShape = (currentPt: Point) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.scale(dpr, dpr);
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    const start = startPointRef.current;
    strokePointsRef.current = [currentPt];

    // Temporary element to preview
    const tempEl: CanvasElement = {
      id: 'temp-preview',
      type: activeTool as any,
      x: start.x,
      y: start.y,
      width: currentPt.x - start.x,
      height: currentPt.y - start.y,
      strokeColor,
      fillColor: fillColor || 'transparent',
      strokeWidth,
      authorId: myAuthorId,
      lamportTs: 0,
      updatedAt: 0
    };

    renderElement(ctx, tempEl);
  };

  const clearOverlayCanvas = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Mouse Wheel Zoom (Centered on Cursor)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.2), 4.0);

    // Zoom centering algebra
    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoom);

    setZoom(newZoom);
    setPanOffset({ x: newPanX, y: newPanY });
  };

  // Double Click Handler (for Editing Sticky Notes)
  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = overlayCanvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const canvasPt = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
    const hitSticky = [...elements].reverse().find(el => el.type === 'sticky' && !el.isDeleted && isPointInElement(canvasPt, el));

    if (hitSticky) {
      setEditingElement({
        id: hitSticky.id,
        x: hitSticky.x,
        y: hitSticky.y,
        text: hitSticky.text || '',
        isSticky: true
      });
    }
  };

  // Commit text editing
  const handleCommitText = () => {
    if (!editingElement) return;

    if (editingElement.isSticky) {
      const existing = elements.find(e => e.id === editingElement.id);
      if (existing) {
        onUpdateElement({
          ...existing,
          text: editingElement.text,
          updatedAt: Date.now()
        });
      }
    } else {
      if (editingElement.text.trim()) {
        const newTextEl: CanvasElement = {
          id: editingElement.id,
          type: 'text',
          x: editingElement.x,
          y: editingElement.y,
          width: 300,
          text: editingElement.text,
          strokeColor,
          fontSize: fontSize || 22,
          strokeWidth: 1,
          authorId: myAuthorId,
          authorName: myAuthorName,
          lamportTs: 1,
          updatedAt: Date.now()
        };
        onCommitElement(newTextEl);
      }
    }

    setEditingElement(null);
  };

  return (
    <div 
      ref={containerRef}
      onWheel={handleWheel}
      className={`relative w-full h-[calc(100vh-3.5rem)] overflow-hidden bg-slate-950 select-none ${
        isPanning ? 'cursor-grab active:cursor-grabbing' : activeTool === 'select' ? 'cursor-default' : 'cursor-crosshair'
      }`}
    >
      {/* Tier 1 Dual Canvas: Committed Scene Graph Base Buffer */}
      <canvas
        ref={baseCanvasRef}
        className="absolute inset-0 block pointer-events-none"
      />

      {/* Tier 1 Dual Canvas: Scratchpad Overlay & Event Collector */}
      <canvas
        ref={overlayCanvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        className="absolute inset-0 block touch-none z-0"
      />

      {/* In-Place Text / Sticky Note Floating Editor */}
      {editingElement && (
        <div
          className="absolute z-20 shadow-2xl"
          style={{
            left: `${canvasToScreen(editingElement.x, editingElement.y).x}px`,
            top: `${canvasToScreen(editingElement.x, editingElement.y).y}px`,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left'
          }}
        >
          <textarea
            autoFocus
            rows={editingElement.isSticky ? 5 : 2}
            value={editingElement.text}
            onChange={(e) => setEditingElement({ ...editingElement, text: e.target.value })}
            onBlur={handleCommitText}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !editingElement.isSticky) {
                e.preventDefault();
                handleCommitText();
              }
            }}
            placeholder={editingElement.isSticky ? 'Type sticky note text...' : 'Type text here...'}
            className={`p-3 rounded-xl border border-sky-400 outline-none shadow-2xl font-sans resize-none ${
              editingElement.isSticky 
                ? 'bg-amber-100 text-amber-950 text-sm w-44 font-medium' 
                : 'bg-slate-900/90 text-white text-lg w-72'
            }`}
          />
          <div className="text-[10px] text-slate-400 font-mono mt-1 bg-slate-900/80 px-2 py-0.5 rounded inline-block">
            Press Shift+Enter for new line • Click outside to save
          </div>
        </div>
      )}

      {/* Bottom-Right Zoom HUD Controls */}
      <div className="fixed bottom-6 right-6 z-20 flex items-center gap-1.5 p-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-xl font-mono text-xs text-slate-300">
        <button
          onClick={() => {
            const newZ = Math.max(0.2, zoom - 0.2);
            setZoom(newZ);
          }}
          title="Zoom Out"
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setZoom(1.0);
            setPanOffset({ x: 0, y: 0 });
          }}
          title="Reset View (100%)"
          className="px-2 py-1 rounded hover:bg-slate-800 text-[11px] font-bold text-slate-200"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={() => {
            const newZ = Math.min(4.0, zoom + 0.2);
            setZoom(newZ);
          }}
          title="Zoom In"
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setPanOffset({ x: 0, y: 0 });
          }}
          title="Center Canvas"
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white border-l border-slate-700 ml-0.5"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
