import { locations } from "../data/locations";
import roadData from "../data/roads.json";
import { ILocation, Road, RoadLink, RouteDetails, RouteStep } from "../types";
import { buildRoadNetwork } from "./roadNetwork";

interface QueueItem {
  id: string;
  priority: number;
}

class PriorityQueue {
  private items: QueueItem[] = [];

  enqueue(id: string, priority: number) {
    this.items.push({ id, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): QueueItem | undefined {
    return this.items.shift();
  }
}

const SHORTEST_STEP = 25; // metres

const network = buildRoadNetwork(locations, roadData.roads as unknown as Road[]);
const placeById = new Map(locations.map((place) => [place.id, place]));

/** Dijkstra: always explore the closest unexplored point next. Returns null if there is no route. */
export function findRoute(startId: string, endId: string): RouteDetails | null {
  const start = placeById.get(startId);
  const end = placeById.get(endId);
  if (!start || !end || !network.has(startId) || !network.has(endId)) return null;

  const distances = new Map<string, number>([[startId, 0]]);
  const arrivedBy = new Map<string, { from: string; link: RoadLink }>();
  const queue = new PriorityQueue();
  queue.enqueue(startId, 0);

  for (let item = queue.dequeue(); item; item = queue.dequeue()) {
    if (item.id === endId) break;
    if (item.priority > distances.get(item.id)!) continue; // a shorter way was already found

    for (const link of network.get(item.id)!) {
      const distance = item.priority + link.metres;
      if (distance < (distances.get(link.to) ?? Infinity)) {
        distances.set(link.to, distance);
        arrivedBy.set(link.to, { from: item.id, link });
        queue.enqueue(link.to, distance);
      }
    }
  }

  const totalDistance = distances.get(endId);
  if (totalDistance === undefined) return null;

  const links: RoadLink[] = [];
  for (let id = endId; id !== startId; ) {
    const { from, link } = arrivedBy.get(id)!;
    links.unshift(link);
    id = from;
  }

  return {
    points: links.flatMap((link, index) => (index === 0 ? link.points : link.points.slice(1))),
    steps: describe(start, end, links),
    totalDistance,
  };
}

/**
 * One step per road, so ten short pieces of University Road read as one step.
 * Tiny pieces, such as crossing a junction, are counted with the road around them.
 */
function describe(start: ILocation, end: ILocation, links: RoadLink[]): RouteStep[] {
  const joinSameRoad = (parts: { name?: string; metres: number }[]) => {
    const joined: { name?: string; metres: number }[] = [];
    for (const { name, metres } of parts) {
      const last = joined[joined.length - 1];
      if (last && last.name === name) last.metres += metres;
      else joined.push({ name, metres });
    }
    return joined;
  };

  const roads: { name?: string; metres: number }[] = [];
  let carried = 0; // tiny pieces before the first real road
  for (const part of joinSameRoad(links)) {
    if (part.metres >= SHORTEST_STEP) {
      roads.push({ ...part, metres: part.metres + carried });
      carried = 0;
    } else if (roads.length > 0) roads[roads.length - 1].metres += part.metres;
    else carried += part.metres;
  }
  if (carried > 0) roads.push({ metres: carried });

  return [
    { instruction: `Start at ${start.name}`, metres: 0 },
    ...joinSameRoad(roads).map(({ name, metres }) => ({
      instruction: name ? `Follow ${name}` : "Follow the unnamed road or path",
      metres,
    })),
    { instruction: `Arrive at ${end.name}`, metres: 0 },
  ];
}
