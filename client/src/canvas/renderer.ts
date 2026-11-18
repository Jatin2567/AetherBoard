import { CanvasElement, Point } from '../types/protocol';
import { drawSpline } from './spline';
import { decodeDeltaCoordinates } from './compression';

/**
 * Sticky Note Pastel Themes
 */
export const STICKY_THEMES: Record<string, { bg: string; border: string; text: string; header: string }> = {
  yellow: { bg: '#fef08a', border: '#fde047', text: '#713f12', header: '#eab308' },
  peach:  { bg: '#fed7aa', border: '#fdba74', text: '#7c2d12', header: '#f97316' },
  sky:    { bg: '#bae6fd', border: '#7dd3fc', text: '#0c4a6e', header: '#0284c7' },
  mint:   { bg: '#bbf7d0', border: '#86efac', text: '#14532d', header: '#16a34a' },
  purple: { bg: '#e9d5ff', border: '#d8b4fe', text: '#581c87', header: '#9333ea' },
  rose:   { bg: '#fecdd3', border: '#fda4af', text: '#881337', header: '#e11d48' },
};

/**
 * High-Performance Renderer for AetherBoard Scene Graph Elements
 */
export function renderElement(ctx: CanvasRenderingContext2D, el: CanvasElement) {
  if (el.isDeleted) return;

  ctx.save();

  // Restore points from delta stream if points are empty
  let points = el.points;
  if ((!points || points.length === 0) && el.deltaPoints && el.deltaPoints.length > 0) {
    points = decodeDeltaCoordinates(el.deltaPoints);
  }

  switch (el.type) {
    case 'pencil': {
      if (!points || points.length === 0) break;
      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = el.opacity ?? 1.0;
      drawSpline(ctx, points);
      break;
    }

    case 'brush': {
      if (!points || points.length === 0) break;
      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth * 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.35; // Translucent highlighter effect
      drawSpline(ctx, points);
      break;
    }

    case 'rectangle': {
      const w = el.width || 0;
      const h = el.height || 0;
      const r = 8; // Border radius
      
      ctx.globalAlpha = el.opacity ?? 1.0;
      ctx.beginPath();
      ctx.roundRect(el.x, el.y, w, h, r);

      if (el.fillColor && el.fillColor !== 'transparent') {
        ctx.fillStyle = el.fillColor;
        ctx.fill();
      }

      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth;
      ctx.stroke();
      break;
    }

    case 'circle': {
      const rx = Math.abs((el.width || 0) / 2);
      const ry = Math.abs((el.height || 0) / 2);
      const cx = el.x + rx;
      const cy = el.y + ry;

      ctx.globalAlpha = el.opacity ?? 1.0;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2);

      if (el.fillColor && el.fillColor !== 'transparent') {
        ctx.fillStyle = el.fillColor;
        ctx.fill();
      }

      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth;
      ctx.stroke();
      break;
    }

    case 'line': {
      const x2 = el.x + (el.width || 0);
      const y2 = el.y + (el.height || 0);

      ctx.globalAlpha = el.opacity ?? 1.0;
      ctx.strokeStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(el.x, el.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      break;
    }

    case 'arrow': {
      const x2 = el.x + (el.width || 0);
      const y2 = el.y + (el.height || 0);

      ctx.globalAlpha = el.opacity ?? 1.0;
      ctx.strokeStyle = el.strokeColor;
      ctx.fillStyle = el.strokeColor;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineCap = 'round';

      // Draw shaft
      ctx.beginPath();
      ctx.moveTo(el.x, el.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Draw arrowhead
      const angle = Math.atan2(y2 - el.y, x2 - el.x);
      const headLength = Math.max(12, el.strokeWidth * 3);
      const headAngle = Math.PI / 6;

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(
        x2 - headLength * Math.cos(angle - headAngle),
        y2 - headLength * Math.sin(angle - headAngle)
      );
      ctx.lineTo(
        x2 - headLength * Math.cos(angle + headAngle),
        y2 - headLength * Math.sin(angle + headAngle)
      );
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'sticky': {
      const w = el.width || 180;
      const h = el.height || 180;
      const themeKey = el.stickyColor || 'yellow';
      const theme = STICKY_THEMES[themeKey] || STICKY_THEMES.yellow;

      // Soft paper drop shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 5;

      // Background card
      ctx.fillStyle = theme.bg;
      ctx.beginPath();
      ctx.roundRect(el.x, el.y, w, h, 10);
      ctx.fill();

      // Reset shadow for borders & text
      ctx.shadowColor = 'transparent';

      // Subtle top header strip
      ctx.fillStyle = theme.header;
      ctx.beginPath();
      ctx.roundRect(el.x, el.y, w, 14, [10, 10, 0, 0]);
      ctx.fill();

      // Border
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Multi-line Text inside Sticky Note
      if (el.text) {
        ctx.fillStyle = theme.text;
        const fontSize = el.fontSize || 15;
        ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        wrapAndDrawText(ctx, el.text, el.x + 14, el.y + 32, w - 28, fontSize * 1.35);
      }
      break;
    }

    case 'text': {
      if (!el.text) break;
      const fontSize = el.fontSize || 20;
      ctx.fillStyle = el.strokeColor || '#f8fafc';
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textBaseline = 'top';

      wrapAndDrawText(ctx, el.text, el.x, el.y, Math.max(el.width || 250, 100), fontSize * 1.3);
      break;
    }
  }

  ctx.restore();
}

/**
 * Word Wrapping Canvas Text Helper
 */
function wrapAndDrawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const paragraphs = text.split('\n');
  let currentY = y;

  for (const para of paragraphs) {
    const words = para.split(' ');
    let line = '';

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
}

/**
 * Calculates axis-aligned bounding box (AABB) for an element
 */
export function getElementBoundingBox(el: CanvasElement): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} {
  if (el.type === 'pencil' || el.type === 'brush') {
    let points = el.points;
    if ((!points || points.length === 0) && el.deltaPoints) {
      points = decodeDeltaCoordinates(el.deltaPoints);
    }
    if (!points || points.length === 0) {
      return { minX: el.x, minY: el.y, maxX: el.x, maxY: el.y, width: 0, height: 0 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of points) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    const pad = el.strokeWidth * 2;
    return {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
      width: (maxX - minX) + pad * 2,
      height: (maxY - minY) + pad * 2
    };
  }

  const w = el.width || 0;
  const h = el.height || 0;
  const minX = Math.min(el.x, el.x + w);
  const maxX = Math.max(el.x, el.x + w);
  const minY = Math.min(el.y, el.y + h);
  const maxY = Math.max(el.y, el.y + h);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Point In Bounding Box Hit Test
 */
export function isPointInElement(point: Point, el: CanvasElement): boolean {
  const box = getElementBoundingBox(el);
  const buffer = 8;
  return (
    point.x >= box.minX - buffer &&
    point.x <= box.maxX + buffer &&
    point.y >= box.minY - buffer &&
    point.y <= box.maxY + buffer
  );
}
