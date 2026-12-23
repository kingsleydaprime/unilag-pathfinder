import { RoadLink, RoadNetwork } from "../types";
import { distanceBetween } from "../utils/geo";
import { MinHeap } from "./minHeap";

export interface ShortestPath {
  distance: number;
  links: RoadLink[];
  /** Points in the order the algorithm settled them. */
  explored: string[];
  /** The shortest distance found so far to every point the search saw. */
  distances: Map<string, number>;
}

/**
 * Dijkstra's algorithm.
 *
 * Keep the shortest known distance to every point. Repeatedly take the closest
 * unsettled point and see whether going through it makes its neighbours closer.
 * Distances are never negative, so once a point is taken nothing can beat it.
 */
export function dijkstra(network: RoadNetwork, start: string, end: string): ShortestPath | null {
  return search(network, start, end, () => 0);
}

/**
 * A* is Dijkstra with a sense of direction: it also counts the straight-line
 * distance left to go, so it looks towards the destination first. The answer is
 * still the shortest because no road can be shorter than a straight line.
 */
export function aStar(network: RoadNetwork, start: string, end: string): ShortestPath | null {
  const target = network.get(end)?.[0]?.points[0];
  if (!target) return null;
  // 0.999 leaves room for rounding, so the guess is never too high.
  return search(network, start, end, (id) => distanceBetween(network.get(id)![0].points[0], target) * 0.999);
}

function search(
  network: RoadNetwork,
  start: string,
  end: string,
  estimateLeft: (id: string) => number
): ShortestPath | null {
  if (!network.has(start) || !network.has(end)) return null;

  const distances = new Map<string, number>([[start, 0]]);
  const arrivedBy = new Map<string, { from: string; link: RoadLink }>();
  const settled = new Set<string>();
  const queue = new MinHeap<string>();
  queue.push(start, estimateLeft(start));

  for (let next = queue.pop(); next; next = queue.pop()) {
    const current = next.value;
    // A point is queued again whenever a shorter way is found. Skip the old copies.
    if (settled.has(current)) continue;
    settled.add(current);
    if (current === end) break;

    const travelled = distances.get(current)!;
    for (const link of network.get(current)!) {
      const distance = travelled + link.metres;
      if (distance < (distances.get(link.to) ?? Infinity)) {
        distances.set(link.to, distance);
        arrivedBy.set(link.to, { from: current, link });
        queue.push(link.to, distance + estimateLeft(link.to));
      }
    }
  }

  if (!settled.has(end)) return null;

  // Walk back from the end to the start, then flip the order.
  const links: RoadLink[] = [];
  for (let id = end; id !== start; ) {
    const { from, link } = arrivedBy.get(id)!;
    links.push(link);
    id = from;
  }
  return { distance: distances.get(end)!, links: links.reverse(), explored: [...settled], distances };
}
