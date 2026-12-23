# UNILAG Pathfinder

Dijkstra's algorithm, written from scratch and tested on a real map: the University of Lagos, Akoka campus.

Pick a start and a destination. Dijkstra spreads out from the start in blue until it reaches the destination, then the shortest path lights up in yellow.

**Live:** [unilag-pathfinder.vercel.app](https://unilag-pathfinder.vercel.app)

## The algorithm

The campus is a graph. Junctions and places are the points, roads are the links between them, and each link's weight is its length in metres.

1. Start with a distance of 0 at the start and infinity everywhere else.
2. Take the closest point that isn't settled yet, and settle it.
3. For each of its neighbours, check whether going through this point is shorter. If it is, save the new distance and where it came from.
4. Repeat until the destination is settled, then walk back to the start to get the path.

Distances are never negative, so nothing can beat a point's distance once it's settled.

| File | What it does |
|---|---|
| `src/algorithms/minHeap.ts` | Binary heap that hands back the closest point first |
| `src/algorithms/shortestPath.ts` | Dijkstra, plus A* for comparison |
| `src/utils/roadNetwork.ts` | Turns roads and places into the graph |
| `src/utils/pathfinder.ts` | Runs Dijkstra and prepares the route, steps and search for the screen |
| `src/components/CampusMap.tsx` | Draws the map and the search as SVG |

There is no pathfinding library and no map library.

## How the answers are checked

- Dijkstra and A* are compared with Bellman-Ford, a different shortest path algorithm, for every pair of points on the map.
- Every place can be reached from every other place, and the distance is the same in both directions.
- No route is shorter than a straight line, and the steps add up to the total.

```bash
npm test
```

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

## Map data

- **Roads:** `src/data/roads.json` comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributors, ODbL). Don't edit it by hand. To refresh it, run `node scripts/build-roads.mjs`, then `npm test`.
- **Places:** the other files in `src/data`. Each `position` is latitude, then longitude. A place joins its nearest road automatically. If people go in from a different road, add an `entrance`: the point where the walkway leaves that road.
- **Unconfirmed places:** a place without a `position` can't be routed to, and is listed in `src/data/locations.test.ts`. Don't guess positions.
- **Missing footpaths:** Dijkstra finds the shortest path on the map it's given. Where a footpath isn't on the map, the route goes the long way round. Sports Center Bus Stop to the Swimming Pool is one example.
