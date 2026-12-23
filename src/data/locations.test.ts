import { describe, expect, it } from "vitest";
import { distanceBetween } from "../utils/geo";
import { findRoute } from "../utils/pathfinder";
import { locations } from "./locations";

// Every place the app must have. Add new places here on purpose, so that
// deleting or renaming one by accident fails the tests.
const EXPECTED_IDS = [
  "main-gate", "secondary-gate",
  "faculty-of-science", "faculty-of-arts", "faculty-of-engineering",
  "faculty-of-environmental-science", "faculty-of-education", "faculty-of-law",
  "faculty-of-management-science",
  "senate-building", "cits", "student-affairs-office", "security-office",
  "wema-bank", "first-bank", "access-bank", "gt-bank", "zenith-bank",
  "education-bus-stop", "sports-center-bus-stop", "new-hall-bus-stop", "cits-bus-stop",
  "education-junction", "sports-center-junction", "new-hall-junction",
  "ecobank-junction",
  "sports-center", "swimming-pool", "tennis-court",
  "multi-purpose-hall", "new-hall",
  "item-7-go", "unilag-pharmacy",
];

// Nobody has confirmed where these are, so the app doesn't offer them.
// Give a place a position in src/data, then delete it from this list.
const NEEDS_POSITION = [
  "secondary-gate", "faculty-of-arts",
  "student-affairs-office", "security-office",
  "zenith-bank",
  "education-junction", "sports-center-junction", "new-hall-junction",
  "ecobank-junction",
  "sports-center", "tennis-court",
];

const placed = locations.flatMap(({ id, position }) => (position ? [{ id, position }] : []));
const pairs = placed.flatMap((from) => placed.filter((to) => to !== from).map((to) => ({ from, to })));
const routes = pairs.map(({ from, to }) => ({ from, to, route: findRoute(from.id, to.id) }));
const label = ({ from, to }: (typeof pairs)[number]) => `${from.id} -> ${to.id}`;

describe("campus places", () => {
  it("has every expected place exactly once", () => {
    expect(locations.map(({ id }) => id).sort()).toEqual([...EXPECTED_IDS].sort());
  });

  it("has a position for every place, except the listed unconfirmed ones", () => {
    const missing = locations.filter(({ position }) => !position).map(({ id }) => id);
    expect(missing.sort()).toEqual([...NEEDS_POSITION].sort());
  });

  it("puts every place on campus, not swapped or mistyped", () => {
    const outside = placed.filter(
      ({ position: [lat, lng] }) => lat < 6.501 || lat > 6.523 || lng < 3.383 || lng > 3.405
    );
    expect(outside).toEqual([]);
  });

  it("gives no two places the same spot", () => {
    const spots = placed.map(({ position }) => position.join(","));
    expect(new Set(spots).size).toBe(spots.length);
  });
});

describe("walking routes", () => {
  it("can reach every place from every other place", () => {
    expect(routes.filter(({ route }) => !route).map(label)).toEqual([]);
  });

  it("starts and ends exactly at the chosen places", () => {
    const wrong = routes.filter(
      ({ from, to, route }) =>
        distanceBetween(route!.points[0], from.position) > 0.01 ||
        distanceBetween(route!.points[route!.points.length - 1], to.position) > 0.01
    );
    expect(wrong.map(label)).toEqual([]);
  });

  it("is never shorter than a straight line", () => {
    const impossible = routes.filter(
      ({ from, to, route }) => route!.totalDistance < distanceBetween(from.position, to.position) - 0.01
    );
    expect(impossible.map(label)).toEqual([]);
  });

  it("is the same length in both directions", () => {
    const uneven = routes.filter(
      ({ from, to, route }) => Math.abs(route!.totalDistance - findRoute(to.id, from.id)!.totalDistance) > 0.01
    );
    expect(uneven.map(label)).toEqual([]);
  });

  it("has steps that add up to the whole distance", () => {
    const wrong = routes.filter(
      ({ route }) => Math.abs(route!.steps.reduce((sum, { metres }) => sum + metres, 0) - route!.totalDistance) > 0.01
    );
    expect(wrong.map(label)).toEqual([]);
  });

  it("records each searched road once, starting from a point already reached", () => {
    for (const { route } of routes) {
      const seen = route!.searched.map(({ points }) => JSON.stringify([...points].sort()));
      expect(new Set(seen).size).toBe(seen.length);
      expect(route!.searched.every(({ startsAt }) => startsAt < route!.totalDistance)).toBe(true);
      expect(route!.searched[0].startsAt).toBe(0);
    }
  });

  it("goes into CITS from Kosoko Drive, straight across from the bus stop", () => {
    const { totalDistance } = findRoute("cits-bus-stop", "cits")!;
    expect(totalDistance).toBeGreaterThan(60);
    expect(totalDistance).toBeLessThan(110);
  });

  it("passes the pharmacy, then Item 7 Go, then the CITS bus stop", () => {
    const fromGate = (id: string) => findRoute("main-gate", id)!.totalDistance;
    const toStop = (id: string) => findRoute(id, "cits-bus-stop")!.totalDistance;
    expect(fromGate("unilag-pharmacy")).toBeLessThan(fromGate("item-7-go"));
    expect(fromGate("item-7-go")).toBeLessThan(fromGate("cits-bus-stop"));
    expect(toStop("unilag-pharmacy")).toBeLessThan(100);
    expect(toStop("item-7-go")).toBeLessThan(toStop("unilag-pharmacy"));
  });

  it("passes the bus stops in order along University Road", () => {
    const stops = ["education", "sports-center", "new-hall", "cits"].map((name) => `${name}-bus-stop`);
    const distances = stops.map((id) => findRoute("main-gate", id)!.totalDistance);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("returns nothing for a place it can't route to", () => {
    expect(findRoute("main-gate", "no-such-place")).toBeNull();
  });
});
