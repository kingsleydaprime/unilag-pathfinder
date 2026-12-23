import { describe, expect, it } from "vitest";
import { pickablePoints, roads } from "./pathfinder";
import { createProjection } from "./geo";
import { fitTo, placeLabels, zoomBy } from "./mapView";

const size = { width: 400, height: 300 };

describe("map view", () => {
  it("fits every point on screen inside the margin", () => {
    const points = [{ x: 100, y: 50 }, { x: 2100, y: 900 }];
    const view = fitTo(points, size, 30);
    for (const { x, y } of points) {
      expect(x * view.scale + view.x).toBeGreaterThanOrEqual(29.99);
      expect(x * view.scale + view.x).toBeLessThanOrEqual(370.01);
      expect(y * view.scale + view.y).toBeGreaterThanOrEqual(29.99);
      expect(y * view.scale + view.y).toBeLessThanOrEqual(270.01);
    }
  });

  it("keeps the spot under your finger still while zooming, even at the limit", () => {
    const view = { x: 10, y: -20, scale: 0.4 };
    const finger = { x: 123, y: 77 };
    for (const factor of [1.5, 0.5, 100, 0.0001]) {
      const next = zoomBy(view, factor, finger);
      expect((finger.x - next.x) / next.scale).toBeCloseTo((finger.x - view.x) / view.scale);
      expect((finger.y - next.y) / next.scale).toBeCloseTo((finger.y - view.y) / view.scale);
    }
  });

  it("always names the main gate on the opening map, on small and large screens", () => {
    const { project } = createProjection(roads.flatMap(({ points }) => points), 0);
    const places = pickablePoints.filter(({ isPlace }) => isPlace);
    for (const [width, height] of [[320, 380], [360, 500], [390, 640], [430, 700], [880, 800], [1500, 900]]) {
      const view = fitTo(places.map(({ position }) => project(position)), { width: width - 60, height }, 44);
      const labels = placeLabels(
        places.map(({ id, name, position }) => {
          const { x, y } = project(position);
          return { id, text: name, big: false, at: { x: x * view.scale + view.x, y: y * view.scale + view.y } };
        }),
        { width, height },
        [[width - 60, 0, width, 172]]
      );
      expect(labels.map(({ id }) => id), `${width}x${height}`).toContain("main-gate");
    }
  });

  it("never lets labels overlap and leaves out places that are off screen", () => {
    const at = (x: number, y: number, id: string) => ({ id, text: "Faculty of Something", at: { x, y }, big: false });
    const placed = placeLabels([at(200, 150, "a"), at(205, 152, "b"), at(210, 154, "c"), at(-50, 20, "off")], size);
    expect(placed.map(({ id }) => id)).toContain("a");
    expect(placed.map(({ id }) => id)).not.toContain("off");
    const spots = placed.map(({ spot }) => `${spot.x},${spot.y}`);
    expect(new Set(spots).size).toBe(spots.length);
  });
});
