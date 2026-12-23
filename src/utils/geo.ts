import { LatLng } from "../types";

const EARTH_RADIUS = 6371008.8; // metres
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance in metres. Over a campus the ground is close enough to flat. */
export function distanceBetween([latA, lngA]: LatLng, [latB, lngB]: LatLng): number {
  // Lines of longitude get closer together away from the equator, hence the cosine.
  const x = toRadians(lngB - lngA) * Math.cos(toRadians((latA + latB) / 2));
  const y = toRadians(latB - latA);
  return Math.hypot(x, y) * EARTH_RADIUS;
}

export function lengthOf(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distanceBetween(points[i - 1], points[i]);
  return total;
}

/** The closest point to `target` on the straight piece from `a` to `b`. */
export function closestPointOnPiece(target: LatLng, a: LatLng, b: LatLng): LatLng {
  const shrink = Math.cos(toRadians(target[0]));
  const dx = (b[1] - a[1]) * shrink;
  const dy = b[0] - a[0];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return a;

  const along = ((target[1] - a[1]) * shrink * dx + (target[0] - a[0]) * dy) / lengthSquared;
  const t = Math.max(0, Math.min(1, along)); // stay between a and b
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
