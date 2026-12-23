# UNILAG Pathfinder

Finds walking routes around the University of Lagos, Akoka campus.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

## Map data

- **Roads:** `src/data/roads.json` comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributors, ODbL). Don't edit it by hand. To refresh it, run `node scripts/build-roads.mjs`, then `npm test`.
- **Places:** the other files in `src/data`. Each `position` is latitude, then longitude. A place joins its nearest road automatically, so it needs no connections.
- **Unconfirmed places:** a place without a `position` is hidden in the app and listed in `src/data/locations.test.ts`. Don't guess positions.
