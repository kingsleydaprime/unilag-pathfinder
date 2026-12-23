import { ILocation } from "../types";

/**
 * Adds the missing return path for every connection, so A -> B also gives B -> A
 * with the same distance and road name.
 *
 * A return path already written in the data is left alone, even when its distance
 * is different. Choosing between two distances needs campus knowledge, so
 * the tests report those pairs instead.
 */
export function makePathsTwoWay(locations: ILocation[]): ILocation[] {
  const twoWay = locations.map((location) => ({
    ...location,
    connections: [...location.connections],
  }));
  const byId = new Map(twoWay.map((location) => [location.id, location]));

  for (const from of locations) {
    for (const connection of from.connections) {
      const destination = byId.get(connection.to);
      if (!destination) continue; // Unknown ID: the tests catch this
      if (destination.connections.some((back) => back.to === from.id)) continue;

      destination.connections.push({
        ...connection,
        to: from.id,
        description: `Continue to ${from.name}`,
      });
    }
  }

  return twoWay;
}
