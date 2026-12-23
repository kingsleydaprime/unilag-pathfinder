import { dijkstra } from "../algorithms/shortestPath";
import { locations } from "../data/locations";
import roadData from "../data/roads.json";
import { LatLng, Road, RoadLink, RouteDetails, RouteStep } from "../types";
import { buildRoadNetwork } from "./roadNetwork";

const SHORTEST_STEP = 25; // metres

export const roads = roadData.roads as unknown as Road[];
export const network = buildRoadNetwork(locations, roads);
const placeById = new Map(locations.map((place) => [place.id, place]));

/** Every point a person can pick: the places, and every junction or road end. */
export const pickablePoints = [...network.keys()]
  .filter((id) => !id.startsWith("beside:"))
  .map((id) => ({ id, position: network.get(id)![0].points[0] as LatLng, name: nameOf(id), isPlace: placeById.has(id) }));

function nameOf(id: string): string {
  const place = placeById.get(id);
  if (place) return place.name;
  const links = network.get(id)!;
  const road = links.find(({ name }) => name)?.name;
  const atEnd = links.length === 1;
  return `${atEnd ? "End of" : "Point on"} ${road ?? "an unnamed road"}`;
}

/** The shortest walk between two points, or null if there isn't one. */
export function findRoute(startId: string, endId: string): RouteDetails | null {
  const path = dijkstra(network, startId, endId);
  if (!path) return null;
  return {
    points: path.links.flatMap(({ points }, index) => (index === 0 ? points : points.slice(1))),
    steps: describe(nameOf(startId), nameOf(endId), path.links),
    totalDistance: path.distance,
  };
}

/**
 * One step per road, so ten short pieces of University Road read as one step.
 * Tiny pieces, such as crossing a junction, are counted with the road around them.
 */
function describe(start: string, end: string, links: RoadLink[]): RouteStep[] {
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
    { instruction: `Start at ${start}`, metres: 0 },
    ...joinSameRoad(roads).map(({ name, metres }) => ({
      instruction: name ? `Follow ${name}` : "Follow the unnamed road or path",
      metres,
    })),
    { instruction: `Arrive at ${end}`, metres: 0 },
  ];
}
