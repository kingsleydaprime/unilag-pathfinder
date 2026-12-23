// Turns OpenStreetMap roads inside the UNILAG boundary into src/data/roads.json.
//
//   node scripts/build-roads.mjs              download fresh data from OpenStreetMap
//   node scripts/build-roads.mjs saved.json   use a saved Overpass download instead
//
// Data © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
import { readFileSync, writeFileSync } from "node:fs";

const CAMPUS_OUTLINE_ID = 539288366; // OSM way "University of Lagos"
const NOT_WALKABLE = new Set(["motorway", "motorway_link", "trunk", "trunk_link", "rest_area", "construction", "proposed"]);
const QUERY = `[out:json][timeout:50];
  (way["highway"](6.500,3.380,6.525,3.406); way(${CAMPUS_OUTLINE_ID}););
  out body geom;`;

async function download() {
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "User-Agent": "campus-map-build/1.0" },
    body: new URLSearchParams({ data: QUERY }),
  });
  if (!response.ok) throw new Error(`OpenStreetMap answered ${response.status}. Try again in a minute.`);
  return response.json();
}

const file = process.argv[2];
const osm = file ? JSON.parse(readFileSync(file, "utf8")) : await download();

const outline = osm.elements.find((el) => el.type === "way" && el.id === CAMPUS_OUTLINE_ID)?.geometry;
if (!outline) throw new Error("The campus outline is missing from the OpenStreetMap data.");

// Point-in-polygon: count how many outline edges a line drawn from the point crosses.
function onCampus({ lat, lon }) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j];
    if (a.lat > lat !== b.lat > lat && lon < ((b.lon - a.lon) * (lat - a.lat)) / (b.lat - a.lat) + a.lon) inside = !inside;
  }
  return inside;
}

// 1. Collect every small piece of road that is on campus and open to walkers.
const position = new Map(); // OSM node -> [lat, lng]
const pieces = new Map(); // OSM node -> pieces of road touching it
for (const way of osm.elements) {
  const tags = way.tags ?? {};
  if (way.type !== "way" || !tags.highway || NOT_WALKABLE.has(tags.highway)) continue;
  if (["private", "no"].includes(tags.access) || tags.foot === "no") continue;

  for (let i = 1; i < way.nodes.length; i++) {
    if (!onCampus(way.geometry[i - 1]) && !onCampus(way.geometry[i])) continue;
    const piece = { a: way.nodes[i - 1], b: way.nodes[i], way: way.id, tags };
    for (const [node, at] of [[piece.a, way.geometry[i - 1]], [piece.b, way.geometry[i]]]) {
      position.set(node, [at.lat, at.lon]);
      if (!pieces.has(node)) pieces.set(node, []);
      pieces.get(node).push(piece);
    }
  }
}

// 2. Keep the biggest connected network. Stray roads nobody can walk to are dropped.
const other = (piece, node) => (piece.a === node ? piece.b : piece.a);
let network = new Set();
const seen = new Set();
for (const start of pieces.keys()) {
  if (seen.has(start)) continue;
  const group = new Set([start]);
  for (const node of group) for (const piece of pieces.get(node)) group.add(other(piece, node));
  group.forEach((node) => seen.add(node));
  if (group.size > network.size) network = group;
}

// 3. Join pieces into longer roads, stopping only at junctions, dead ends and changes of road.
const isStop = (node) => {
  const touching = pieces.get(node);
  return touching.length !== 2 || touching[0].way !== touching[1].way;
};
const used = new Set();
const roads = [];
const follow = (start, first) => {
  const nodes = [start];
  let node = start, piece = first;
  while (piece) {
    used.add(piece);
    node = other(piece, node);
    nodes.push(node);
    piece = isStop(node) ? undefined : pieces.get(node).find((next) => !used.has(next));
  }
  const { tags } = first;
  // Keep the points in the direction OSM drew them, because one-way roads depend on it.
  if (first.a !== start) nodes.reverse();
  roads.push({
    from: nodes[0],
    to: nodes[nodes.length - 1],
    ...(tags.name && { name: tags.name.trim() }),
    kind: tags.highway,
    ...(tags.oneway === "yes" && { oneway: true }),
    points: nodes.map((id) => position.get(id)),
  });
};
for (const pass of ["stops", "loops"]) {
  for (const node of network) {
    if (pass === "stops" && !isStop(node)) continue;
    for (const piece of pieces.get(node)) if (!used.has(piece)) follow(node, piece);
  }
}

const target = new URL("../src/data/roads.json", import.meta.url);
const lines = roads.map((road) => `    ${JSON.stringify(road)}`).join(",\n");
writeFileSync(target, `{\n  "source": "© OpenStreetMap contributors (ODbL)",\n  "dataFrom": ${JSON.stringify(osm.osm3s.timestamp_osm_base)},\n  "roads": [\n${lines}\n  ]\n}\n`);
console.log(`Wrote ${roads.length} roads from ${network.size} OpenStreetMap points.`);
