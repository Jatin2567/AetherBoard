import { Point } from '../types/protocol';

/**
 * Distance Epsilon Filter (Point Decimation)
 * Filters out high-frequency redundant pointer events.
 */
export function decimatePoints(points: Point[], epsilon = 2.5): Point[] {
  if (!points || points.length <= 2) return points || [];

  const result: Point[] = [points[0]];
  let prev = points[0];

  for (let i = 1; i < points.length - 1; i++) {
    const pt = points[i];
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    if (dx * dx + dy * dy >= epsilon * epsilon) {
      result.push(pt);
      prev = pt;
    }
  }

  result.push(points[points.length - 1]);
  return result;
}

/**
 * Delta Encoding for Coordinate Arrays
 * Replaces absolute coordinates with relative offsets:
 * [x0, y0, dx1, dy1, dx2, dy2, ...]
 */
export function encodeDeltaCoordinates(points: Point[]): number[] {
  if (!points || points.length === 0) return [];
  const encoded: number[] = [Math.round(points[0].x), Math.round(points[0].y)];

  for (let i = 1; i < points.length; i++) {
    const dx = Math.round(points[i].x - points[i - 1].x);
    const dy = Math.round(points[i].y - points[i - 1].y);
    encoded.push(dx, dy);
  }

  return encoded;
}

/**
 * Decodes delta-encoded coordinate stream back to absolute Point[]
 */
export function decodeDeltaCoordinates(encoded: number[]): Point[] {
  if (!encoded || encoded.length < 2) return [];
  const points: Point[] = [{ x: encoded[0], y: encoded[1] }];
  let curX = encoded[0];
  let curY = encoded[1];

  for (let i = 2; i < encoded.length; i += 2) {
    curX += encoded[i];
    curY += encoded[i + 1];
    points.push({ x: curX, y: curY });
  }

  return points;
}

/**
 * Computes payload size comparison between raw JSON coordinate objects
 * and delta-encoded integer streams for empirical benchmarking.
 */
export function computePayloadSavings(points: Point[]): {
  rawBytes: number;
  compressedBytes: number;
  percentageSaved: number;
} {
  if (!points || points.length === 0) {
    return { rawBytes: 0, compressedBytes: 0, percentageSaved: 0 };
  }

  // Raw format: [{"x":123.45,"y":678.90}, ...]
  const rawJson = JSON.stringify(points);
  const rawBytes = new TextEncoder().encode(rawJson).length;

  // Delta format: [123,678,2,3,-1,4,...]
  const deltaStream = encodeDeltaCoordinates(points);
  const compressedJson = JSON.stringify(deltaStream);
  const compressedBytes = new TextEncoder().encode(compressedJson).length;

  const savings = Math.max(0, ((rawBytes - compressedBytes) / rawBytes) * 100);

  return {
    rawBytes,
    compressedBytes,
    percentageSaved: Math.round(savings * 10) / 10
  };
}
