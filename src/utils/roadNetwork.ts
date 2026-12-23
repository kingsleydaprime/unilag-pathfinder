import { ILocation, LatLng, Road, RoadLink, RoadNetwork } from "../types";
import { closestPointOnPiece, distanceBetween, lengthOf } from "./geo";

interface Attachment {
  placeId: string;
  road: number;
  /** The point sits between points[piece] and points[piece + 1] of the road. */
  piece: number;
  point: LatLng;
  gap: number; // metres from the place, or its entrance, to the road
}

function attachToNearestRoad(place: ILocation, position: LatLng, roads: Road[]): Attachment {
  let best: Attachment | undefined;
  roads.forEach((road, roadIndex) => {
    for (let piece = 0; piece < road.points.length - 1; piece++) {
      const point = closestPointOnPiece(position, road.points[piece], road.points[piece + 1]);
      const gap = distanceBetween(position, point);
      if (!best || gap < best.gap) best = { placeId: place.id, road: roadIndex, piece, point, gap };
    }
  });
  if (!best) throw new Error("There are no roads to attach places to.");
  return best;
}

/**
 * Builds the walking map: junctions joined by roads, with every place joined to
 * the nearest point on its nearest road, or to its entrance if it has one. Walkers can go both ways on any road.
 */
export function buildRoadNetwork(places: ILocation[], roads: Road[]): RoadNetwork {
  const network: RoadNetwork = new Map();

  const addLink = (from: string, to: string, points: LatLng[], name?: string) => {
    const metres = lengthOf(points);
    const add = (id: string, link: RoadLink) => {
      if (!network.has(id)) network.set(id, []);
      network.get(id)!.push(link);
    };
    add(from, { to, metres, points, name });
    add(to, { to: from, metres, points: [...points].reverse(), name });
  };

  const attachments = places.flatMap((place) =>
    place.position ? [attachToNearestRoad(place, place.entrance ?? place.position, roads)] : []
  );

  roads.forEach((road, roadIndex) => {
    // Cut the road wherever a place joins it, in order along the road.
    const cuts = attachments
      .filter((attachment) => attachment.road === roadIndex)
      .sort((a, b) =>
        a.piece - b.piece ||
        distanceBetween(road.points[a.piece], a.point) - distanceBetween(road.points[b.piece], b.point)
      );

    let id = `road:${road.from}`;
    let point = road.points[0];
    let nextIndex = 1;
    for (const cut of cuts) {
      const cutId = `beside:${cut.placeId}`;
      addLink(id, cutId, [point, ...road.points.slice(nextIndex, cut.piece + 1), cut.point], road.name);
      [id, point, nextIndex] = [cutId, cut.point, cut.piece + 1];
    }
    addLink(id, `road:${road.to}`, [point, ...road.points.slice(nextIndex)], road.name);
  });

  for (const { placeId, point } of attachments) {
    const place = places.find(({ id }) => id === placeId)!;
    addLink(placeId, `beside:${placeId}`, [place.position!, point]);
  }

  return network;
}
