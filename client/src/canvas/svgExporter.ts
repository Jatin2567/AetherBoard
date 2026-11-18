import { CanvasElement } from '../types/protocol';
import { getSplineSvgPath } from './spline';
import { decodeDeltaCoordinates } from './compression';
import { STICKY_THEMES } from './renderer';

/**
 * Pure Vector SVG Serializer
 * Converts AetherBoard Scene Graph into crisp, resolution-independent SVG markup
 */
export function exportToSvg(elements: CanvasElement[], width = 1920, height = 1080): string {
  const activeElements = elements.filter(el => !el.isDeleted);

  let svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&amp;display=swap');
      text { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    </style>
  </defs>
  <!-- Background -->
  <rect width="100%" height="100%" fill="#0f172a"/>
`;

  for (const el of activeElements) {
    let points = el.points;
    if ((!points || points.length === 0) && el.deltaPoints) {
      points = decodeDeltaCoordinates(el.deltaPoints);
    }

    switch (el.type) {
      case 'pencil': {
        if (!points || points.length === 0) break;
        const d = getSplineSvgPath(points);
        svgContent += `  <path d="${d}" fill="none" stroke="${el.strokeColor}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="${el.opacity ?? 1}"/>\n`;
        break;
      }

      case 'brush': {
        if (!points || points.length === 0) break;
        const d = getSplineSvgPath(points);
        svgContent += `  <path d="${d}" fill="none" stroke="${el.strokeColor}" stroke-width="${el.strokeWidth * 3.5}" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>\n`;
        break;
      }

      case 'rectangle': {
        const w = Math.abs(el.width || 0);
        const h = Math.abs(el.height || 0);
        const x = Math.min(el.x, el.x + (el.width || 0));
        const y = Math.min(el.y, el.y + (el.height || 0));
        const fill = el.fillColor && el.fillColor !== 'transparent' ? el.fillColor : 'none';
        svgContent += `  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${el.strokeColor}" stroke-width="${el.strokeWidth}"/>\n`;
        break;
      }

      case 'circle': {
        const rx = Math.abs((el.width || 0) / 2);
        const ry = Math.abs((el.height || 0) / 2);
        const cx = el.x + (el.width || 0) / 2;
        const cy = el.y + (el.height || 0) / 2;
        const fill = el.fillColor && el.fillColor !== 'transparent' ? el.fillColor : 'none';
        svgContent += `  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${el.strokeColor}" stroke-width="${el.strokeWidth}"/>\n`;
        break;
      }

      case 'line': {
        const x2 = el.x + (el.width || 0);
        const y2 = el.y + (el.height || 0);
        svgContent += `  <line x1="${el.x}" y1="${el.y}" x2="${x2}" y2="${y2}" stroke="${el.strokeColor}" stroke-width="${el.strokeWidth}" stroke-linecap="round"/>\n`;
        break;
      }

      case 'arrow': {
        const x2 = el.x + (el.width || 0);
        const y2 = el.y + (el.height || 0);
        const angle = Math.atan2(y2 - el.y, x2 - el.x);
        const headLength = Math.max(12, el.strokeWidth * 3);
        const headAngle = Math.PI / 6;
        const tipX1 = x2 - headLength * Math.cos(angle - headAngle);
        const tipY1 = y2 - headLength * Math.sin(angle - headAngle);
        const tipX2 = x2 - headLength * Math.cos(angle + headAngle);
        const tipY2 = y2 - headLength * Math.sin(angle + headAngle);

        svgContent += `  <g stroke="${el.strokeColor}">
    <line x1="${el.x}" y1="${el.y}" x2="${x2}" y2="${y2}" stroke-width="${el.strokeWidth}" stroke-linecap="round"/>
    <polygon points="${x2},${y2} ${tipX1},${tipY1} ${tipX2},${tipY2}" fill="${el.strokeColor}"/>
  </g>\n`;
        break;
      }

      case 'sticky': {
        const w = el.width || 180;
        const h = el.height || 180;
        const theme = STICKY_THEMES[el.stickyColor || 'yellow'] || STICKY_THEMES.yellow;
        const escapedText = (el.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        svgContent += `  <g transform="translate(${el.x}, ${el.y})">
    <rect width="${w}" height="${h}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1.5"/>
    <rect width="${w}" height="14" rx="10" fill="${theme.header}"/>
    <text x="14" y="42" font-size="${el.fontSize || 14}" fill="${theme.text}">${escapedText}</text>
  </g>\n`;
        break;
      }

      case 'text': {
        const escapedText = (el.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        svgContent += `  <text x="${el.x}" y="${el.y + (el.fontSize || 20)}" font-size="${el.fontSize || 20}" font-weight="600" fill="${el.strokeColor || '#ffffff'}">${escapedText}</text>\n`;
        break;
      }
    }
  }

  svgContent += '</svg>';
  return svgContent;
}

/**
 * Downloads a file to the client's machine
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
