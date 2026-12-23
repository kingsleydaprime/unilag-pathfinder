import { describe, expect, it } from "vitest";
import { RoadNetwork } from "../types";
import { network } from "../utils/pathfinder";
import { MinHeap } from "./minHeap";
import { aStar, dijkstra } from "./shortestPath";

describe("MinHeap", () => {
  it("hands items back smallest first, including repeats", () => {
    const heap = new MinHeap<number>();
    // A fixed, well-mixed list, so a failure can be repeated.
    const numbers = Array.from({ length: 500 }, (_, i) => (i * 7919) % 211);
    numbers.forEach((number) => heap.push(number, number));
    const out = numbers.map(() => heap.pop()!.value);
    expect(out).toEqual([...numbers].sort((a, b) => a - b));
    expect(heap.pop()).toBeUndefined();
  });
});

describe("shortest path", () => {
  const link = (to: string, metres: number) => ({ to, metres, points: [] });

  it("prefers a longer-looking way when it is shorter in total", () => {
    const small: RoadNetwork = new Map([
      ["a", [link("b", 10), link("c", 3)]],
      ["b", [link("a", 10), link("c", 4)]],
      ["c", [link("a", 3), link("b", 4)]],
    ]);
    const path = dijkstra(small, "a", "b")!;
    expect(path.distance).toBe(7);
    expect(path.links.map(({ to }) => to)).toEqual(["c", "b"]);
  });

  it("returns null when there is no way through", () => {
    const split: RoadNetwork = new Map([["a", []], ["b", []]]);
    expect(dijkstra(split, "a", "b")).toBeNull();
  });

  // Bellman-Ford finds the same answers in a completely different, slower way:
  // keep improving every distance until nothing changes.
  const bellmanFord = (start: string) => {
    const distances = new Map([...network.keys()].map((id) => [id, id === start ? 0 : Infinity]));
    for (let changed = true; changed; ) {
      changed = false;
      for (const [from, links] of network) {
        for (const { to, metres } of links) {
          if (distances.get(from)! + metres < distances.get(to)!) {
            distances.set(to, distances.get(from)! + metres);
            changed = true;
          }
        }
      }
    }
    return distances;
  };

  it("Dijkstra and A* are both right for every pair of points on the map", () => {
    const ids = [...network.keys()];
    const wrong: string[] = [];
    ids.forEach((start, index) => {
      const correct = bellmanFord(start);
      // Roads work both ways, so checking each pair once is enough.
      for (const end of ids.slice(index)) {
        const answers = [dijkstra(network, start, end), aStar(network, start, end)];
        for (const answer of answers) {
          const walked = answer?.links.reduce((sum, { metres }) => sum + metres, 0) ?? Infinity;
          if (Math.abs(walked - correct.get(end)!) > 1e-6) wrong.push(`${start} -> ${end}`);
        }
      }
    });
    expect(wrong).toEqual([]);
  }, 60_000);

  it("A* never settles more points than Dijkstra between places", () => {
    const places = [...network.keys()].filter((id) => !id.includes(":"));
    for (const start of places) {
      for (const end of places) {
        const [d, a] = [dijkstra(network, start, end)!, aStar(network, start, end)!];
        expect(a.explored.length).toBeLessThanOrEqual(d.explored.length);
      }
    }
  });
});
