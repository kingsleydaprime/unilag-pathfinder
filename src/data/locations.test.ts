import { describe, expect, it } from "vitest";
import { findPathWithDirections } from "../utils/pathfinder";
import { locations } from "./locations";

// Every place the app must have. Add new places here on purpose, so that
// deleting or renaming one by accident fails the tests.
const EXPECTED_IDS = [
  "main-gate", "secondary-gate",
  "faculty-of-science", "faculty-of-arts", "faculty-of-engineering",
  "faculty-of-environmental-science", "faculty-of-education", "faculty-of-law",
  "faculty-of-management-science",
  "vc-office", "registry-office", "student-affairs-office", "security-office",
  "wema-bank", "first-bank", "access-bank", "gt-bank", "zenith-bank",
  "education-bus-stop", "sports-center-bus-stop", "new-hall-bus-stop", "cits-bus-stop",
  "education-junction", "sports-center-junction", "new-hall-junction",
  "ecobank-junction", "cits-junction",
  "sports-center", "swimming-pool", "tennis-court",
  "multi-purpose-hall", "jelili-adebisi-hall", "new-hall",
];

// The data gives two distances for these paths, depending on direction.
// Nobody has confirmed the right one yet. Delete a line once its data is fixed.
const UNCONFIRMED_DISTANCES = [
  "cits-bus-stop <-> new-hall-bus-stop",
  "faculty-of-arts <-> gt-bank",
  "faculty-of-science <-> main-gate",
  "multi-purpose-hall <-> wema-bank",
  "sports-center-bus-stop <-> tennis-court",
];

const ids = new Set(locations.map((location) => location.id));
const paths = locations.flatMap((location) =>
  location.connections.map((connection) => ({
    from: location.id,
    to: connection.to,
    distance: connection.distance,
  }))
);
const findBack = (path: { from: string; to: string }) =>
  paths.find((other) => other.from === path.to && other.to === path.from);

describe("campus data", () => {
  it("has every expected place exactly once", () => {
    expect(locations.map((location) => location.id).sort()).toEqual([...EXPECTED_IDS].sort());
  });

  it("only connects to places that exist", () => {
    const broken = paths.filter((path) => !ids.has(path.to));
    expect(broken).toEqual([]);
  });

  it("has sensible paths: above zero metres, no loops, no duplicates", () => {
    const keys = paths.map((path) => `${path.from} -> ${path.to}`);
    expect(paths.filter((path) => !(path.distance > 0) || path.from === path.to)).toEqual([]);
    expect(keys.filter((key, index) => keys.indexOf(key) !== index)).toEqual([]);
  });

  it("has a way back for every path", () => {
    const oneWay = paths.filter((path) => !findBack(path));
    expect(oneWay).toEqual([]);
  });

  it("has the same distance both ways, except the listed unconfirmed paths", () => {
    const different = paths
      .filter((path) => path.from < path.to && findBack(path)?.distance !== path.distance)
      .map((path) => `${path.from} <-> ${path.to}`);
    expect(different.sort()).toEqual(UNCONFIRMED_DISTANCES);
  });

  it("can find a route between every pair of places", () => {
    const noRoute: string[] = [];
    for (const from of ids) {
      for (const to of ids) {
        if (from === to) continue;
        const { path } = findPathWithDirections(from, to);
        if (path[0] !== from || path[path.length - 1] !== to) noRoute.push(`${from} -> ${to}`);
      }
    }
    expect(noRoute).toEqual([]);
  });
});
