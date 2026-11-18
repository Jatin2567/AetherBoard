import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  CanvasElement, 
  ToolType, 
  Point, 
  RemoteCursor, 
  CanvasTheme,
  LaserPoint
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
  theme: CanvasTheme;
  isReadOnly?: boolean;
  myAuthorId: string;
  myAuthorName: string;
  remoteCursors: Record<string, RemoteCursor>;
  onCommitElement: (element: CanvasElement) => void;
  onUpdateElement: (element: CanvasElement) => void;
  onDeleteElement: (elementId: string) => void;
  onSendCursor: (x: number, y: number, isDrawing: boolean) => void;
  onSendLaser?: (x: number, y: number) => void;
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
  theme,
  isReadOnly,
  myAuthorId,
  myAuthorName,
  remoteCursors,
  onCommitElement,
  onUpdateElement,
  onDeleteElement,
  onSendCursor,
  onSendLaser,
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

  // Laser Pointer Trail Queue (Ephemeral presentation highlighter)
  const laserTrailRef = useRef<LaserPoint[]>([]);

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

    // Apply Background depending on Theme
    const bgColor = theme === 'white' ? '#ffffff' : theme === 'chalkboard' ? '#064e3b' : '#020617';
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply Camera Transform
    ctx.scale(dpr, dpr);
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    // Draw Subtle Grid Pattern
    drawGrid(ctx, canvas.width / dpr, canvas.height / dpr, panOffset, zoom, theme);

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
  }, [elements, panOffset, zoom, selectedElementId, theme]);

  useEffect(() => {
    drawBaseCanvas();
  }, [drawBaseCanvas]);

  // Background Grid Pattern
  const drawGrid = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    offset: Point,
    z: number,
    currentTheme: CanvasTheme
  ) => {
    ctx.save();
    const gridColor = currentTheme === 'white'
      ? 'rgba(0, 0, 0, 0.06)'
      : currentTheme === 'chalkboard'
      ? 'rgba(255, 255, 255, 0.07)'
      : 'rgba(255, 255, 255, 0.04)';

    ctx.strokeStyle = gridColor;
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

  // 60 FPS Render & Laser Animation Loop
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

      // Animate Laser Trail fading
      if (laserTrailRef.current.length > 0) {
        const currentTime = Date.now();
        // Purge points older than 1100ms
        laserTrailRef.current = laserTrailRef.current.filter(p => currentTime - p.timestamp < 1100);
        drawLaserOverlay();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [onFpsUpdate]);

  // Keyboard Shortcuts (Delete, Space for pan)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingElement) return;

      if (e.code === 'Space') {
        isSpacePressedRef.current = true;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId && !isReadOnly) {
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
  }, [selectedElementId, onDeleteElement, editingElement, isReadOnly]);

  // Pointer Event Handlers with PointerCapture & Stylus Pressure
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editingElement) return;

    // Capture pointer so drawing continues smoothly even outside browser margins
    e.currentTarget.setPointerCapture(e.pointerId);

    // Pan with Middle Click or Spacebar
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
    canvasPt.pressure = e.pressure && e.pressure > 0 ? e.pressure : 1;

    isInteractingRef.current = true;
    startPointRef.current = canvasPt;

    // Laser Pointer Tool
    if (activeTool === 'laser') {
      laserTrailRef.current.push({
        x: canvasPt.x,
        y: canvasPt.y,
        color: '#f43f5e',
        timestamp: Date.now(),
        authorId: myAuthorId
      });
      return;
    }

    if (isReadOnly) return; // Read-only users cannot modify canvas

    // Select Tool Interaction
    if (activeTool === 'select') {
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
    canvasPt.pressure = e.pressure && e.pressure > 0 ? e.pressure : 1;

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

    // Laser Pointer active drag
    if (activeTool === 'laser' && isInteractingRef.current) {
      laserTrailRef.current.push({
        x: canvasPt.x,
        y: canvasPt.y,
        color: '#f43f5e',
        timestamp: Date.now(),
        authorId: myAuthorId
      });
      return;
    }

    if (!isInteractingRef.current || isReadOnly) return;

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

    // Freehand Stroke Sampling
    if (activeTool === 'pencil' || activeTool === 'brush') {
      strokePointsRef.current.push(canvasPt);
      drawScratchpadStroke();
      return;
    }

    // Shape Drawing Preview
    if (['rectangle', 'circle', 'line', 'arrow'].includes(activeTool)) {
      drawScratchpadShape(canvasPt);
      return;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}

    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isInteractingRef.current) return;
    isInteractingRef.current = false;

    if (activeTool === 'laser') {
      return; // Laser trail fades automatically
    }

    if (isReadOnly) return;

    // Finalize Freehand Pencil / Brush Stroke
    if (activeTool === 'pencil' || activeTool === 'brush') {
      if (strokePointsRef.current.length > 0) {
        const decimated = decimatePoints(strokePointsRef.current, 2.5);
        const deltaCoords = encodeDeltaCoordinates(decimated);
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

  // Render Laser Overlay
  const drawLaserOverlay = () => {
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

    const now = Date.now();
    for (let i = 0; i < laserTrailRef.current.length; i++) {
      const pt = laserTrailRef.current[i];
      const age = now - pt.timestamp;
      const progress = 1 - age / 1100;
      if (progress <= 0) continue;

      ctx.save();
      ctx.beginPath();
      const radius = Math.max(3, 8 * progress);
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 63, 94, ${progress * 0.8})`;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 12 * progress;
      ctx.fill();
      ctx.restore();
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

  // Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.2), 4.0);

    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoom);

    setZoom(newZoom);
    setPanOffset({ x: newPanX, y: newPanY });
  };

  // Double Click Handler for Editing Sticky Notes
  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isReadOnly) return;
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
      className={`relative w-full h-[calc(100vh-3.5rem)] overflow-hidden select-none ${
        theme === 'white' ? 'bg-white' : theme === 'chalkboard' ? 'bg-[#064e3b]' : 'bg-slate-950'
      } ${
        isPanning ? 'cursor-grab active:cursor-grabbing' : activeTool === 'select' ? 'cursor-default' : 'cursor-crosshair'
      }`}
    >
      {/* Tier 1 Dual Canvas: Committed Base Buffer */}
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
                : 'bg-slate-900/95 text-white text-lg w-72'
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
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setZoom(1.0);
            setPanOffset({ x: 0, y: 0 });
          }}
          title="Reset View (100%)"
          className="px-2 py-1 rounded hover:bg-slate-800 text-[11px] font-bold text-slate-200 cursor-pointer"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={() => {
            const newZ = Math.min(4.0, zoom + 0.2);
            setZoom(newZ);
          }}
          title="Zoom In"
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setPanOffset({ x: 0, y: 0 });
          }}
          title="Center Canvas"
          className="p-1.5 rounded hover:bg-slate-800 hover:text-white border-l border-slate-700 ml-0.5 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
