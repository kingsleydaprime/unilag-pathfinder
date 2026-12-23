# UNILAG Pathfinder

Finds the shortest walk between any two points on the University of Lagos, Akoka campus, and shows Dijkstra's algorithm spreading across the map as it searches.

- **Algorithm:** `src/algorithms` has the binary heap, Dijkstra and A*, tested on every pair of points against Bellman-Ford.
- **Map:** drawn as SVG in `src/components/CampusMap.tsx`, with no map library.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

## Map data

- **Roads:** `src/data/roads.json` comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributors, ODbL). Don't edit it by hand. To refresh it, run `node scripts/build-roads.mjs`, then `npm test`.
- **Places:** the other files in `src/data`. Each `position` is latitude, then longitude. A place joins its nearest road automatically, so it needs no connections. If people go in from a different road, add an `entrance`: the point where the walkway leaves that road.
- **Unconfirmed places:** a place without a `position` is hidden in the app and listed in `src/data/locations.test.ts`. Don't guess positions.
