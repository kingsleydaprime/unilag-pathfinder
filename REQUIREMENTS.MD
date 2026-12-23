# UNILAG Pathfinder Requirements

## Goal

Build Dijkstra's algorithm from scratch and prove it works on a custom map of the UNILAG campus. Pick one point, pick another, and the algorithm finds the shortest path.

## Algorithm

- Dijkstra's algorithm with a binary heap, and no pathfinding library
- A* for comparison
- Answers checked against Bellman-Ford for every pair of points

## Map

- Custom SVG map, and no map library
- Real roads and distances from OpenStreetMap
- Places with an official name, a common name, other names people use, a type and a position
- Positions confirmed, never guessed

## Interface

- Choose the start and destination by tapping the map or searching
- Show Dijkstra spreading across the map, then the shortest path
- Show how many points Dijkstra checked
- Show the distance, walking time and steps
- Give a helpful message when a place has no position yet
- Work on phones first, then larger screens

## Built with

- Next.js 15, React 19 and TypeScript
- Tailwind CSS
- Vitest

## Ideas for later

- Footpaths missing from OpenStreetMap
- Hostels, including Mariere, food joints and departments
- Cycling and driving times
- Alternative routes
- A walking figure that follows the path
- Live location
