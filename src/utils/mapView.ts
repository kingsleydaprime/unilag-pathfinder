export interface Point {
  x: number;
  y: number;
}

/** Where the map sits on screen: screen = map * scale + offset. */
export interface View extends Point {
  scale: number;
}

export interface Size {
  width: number;
  height: number;
}

export const SCALE_LIMITS = [0.1, 3]; // pixels per metre

const clamp = (value: number, [low, high]: number[]) => Math.max(low, Math.min(high, value));

/** Shows all the given points, centred, with a margin around them. */
export function fitTo(points: Point[], { width, height }: Size, margin: number): View {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = clamp(
    Math.min((width - 2 * margin) / Math.max(right - left, 1), (height - 2 * margin) / Math.max(bottom - top, 1)),
    [SCALE_LIMITS[0], 1.1]
  );
  return { scale, x: width / 2 - ((left + right) / 2) * scale, y: height / 2 - ((top + bottom) / 2) * scale };
}

/** Zooms while keeping the spot under `around` still. */
export function zoomBy(view: View, factor: number, around: Point): View {
  const scale = clamp(view.scale * factor, SCALE_LIMITS);
  const change = scale / view.scale;
  return { scale, x: around.x - (around.x - view.x) * change, y: around.y - (around.y - view.y) * change };
}

export interface LabelRequest {
  id: string;
  text: string;
  at: Point; // on screen
  big: boolean;
}

type Box = [left: number, top: number, right: number, bottom: number];

/** Chooses which labels fit without covering each other or `blocked`. Earlier requests win. */
export function placeLabels(
  requests: LabelRequest[],
  { width, height }: Size,
  blocked: Box[] = []
): (LabelRequest & { spot: Point })[] {
  const taken: Box[] = requests.map(({ at, big }) => {
    const r = big ? 14 : 6;
    return [at.x - r, at.y - r, at.x + r, at.y + r];
  });
  taken.push(...blocked);
  const overlaps = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  return requests.flatMap((request) => {
    const { text, at, big } = request;
    if (at.x < 0 || at.x > width || at.y < 0 || at.y > height) return [];
    const half = (text.length * (big ? 7.8 : 6.8) + 8) / 2;
    const gap = big ? 20 : 12;
    const [above, below] = [at.y - gap, at.y + gap + 13];
    const lean = half * 0.7;
    // Best spots first: centred, then leaning to one side, then beside the pin.
    const spots = [
      [at.x, above], [at.x, below],
      [at.x - lean, above], [at.x + lean, above], [at.x - lean, below], [at.x + lean, below],
      [at.x + half + gap - 2, at.y + 4], [at.x - half - gap + 2, at.y + 4],
      [at.x, above - 14], [at.x, below + 14],
    ];
    for (const [wanted, y] of spots) {
      const x = Math.max(half + 4, Math.min(width - half - 4, wanted));
      const box: Box = [x - half, y - 13, x + half, y + 4];
      if (box[1] < 0 || box[3] > height || taken.some((other) => overlaps(box, other))) continue;
      taken.push(box);
      return [{ ...request, spot: { x, y } }];
    }
    return [];
  });
}
