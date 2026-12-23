import { dijkstra, ShortestPath } from "../algorithms/shortestPath";
import { locations } from "../data/locations";
import roadData from "../data/roads.json";
import { LatLng, Road, RoadLink, RouteDetails, RouteStep, SearchedRoad } from "../types";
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
  const road = network.get(id)!.find(({ name }) => name)?.name;
  return `Point on ${road ?? "the map"}`;
}

/** The shortest walk between two points, or null if there isn't one. */
export function findRoute(startId: string, endId: string): RouteDetails | null {
  const path = dijkstra(network, startId, endId);
  if (!path) return null;
  return {
    points: path.links.flatMap(({ points }, index) => (index === 0 ? points : points.slice(1))),
    steps: describe(nameOf(startId), nameOf(endId), path.links),
    totalDistance: path.distance,
    searched: searchedRoads(path),
    pointsChecked: path.explored.length,
  };
}

/** The roads Dijkstra walked along, each one in the direction the search travelled. */
function searchedRoads({ explored, distances, distance }: ShortestPath): SearchedRoad[] {
  return explored.flatMap((id) => {
    const startsAt = distances.get(id)!;
    if (startsAt >= distance) return [];
    return network
      .get(id)!
      // Every road is stored from both ends. Keep the end the search reached first.
      .filter(({ to }) => startsAt < distances.get(to)! || (startsAt === distances.get(to) && id < to))
      .map(({ points, metres }) => ({ points, startsAt, metres }));
  });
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
