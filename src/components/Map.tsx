"use client";
import { useMemo, useState } from "react";
import { findRoute, pickablePoints } from "../utils/pathfinder";
import CampusMap from "./CampusMap";

const formatDistance = (metres: number) =>
  metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`;

export default function Map() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const route = useMemo(() => (start && end && start !== end ? findRoute(start, end) : null), [start, end]);

  // First tap sets the start, second sets the destination, third starts again.
  const pick = (id: string) => {
    if (!start || end) {
      setStart(id);
      setEnd("");
    } else if (id !== start) setEnd(id);
  };

  let message = "";
  if (!start) message = "Tap the map to choose where you're starting.";
  else if (!end) message = "Now tap where you're going.";
  else if (start === end) message = "Choose two different points.";
  else if (!route) message = "There's no route between these points yet.";

  const picker = (label: string, value: string, onChange: (id: string) => void) => (
    <label className="flex-1">
      <span className="block text-sm font-medium">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full p-2 border rounded-lg bg-white text-gray-900 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
      >
        <option value="">Choose a place or tap the map</option>
        {pickablePoints
          .filter(({ id, isPlace }) => isPlace || id === value)
          .map(({ id, name }) => (
            <option key={id} value={id}>{name}</option>
          ))}
      </select>
    </label>
  );

  return (
    <main className="container mx-auto p-4 space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        {picker("Start", start, setStart)}
        {picker("Destination", end, setEnd)}
      </div>

      <p role="status">{message || (route && `Shortest route: ${formatDistance(route.totalDistance)}`)}</p>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="min-w-0 lg:w-2/3">
          <CampusMap start={start} end={end} route={route?.points ?? null} onPick={pick} />
        </div>
        {route && (
          <section className="lg:w-1/3">
            <h2 className="text-lg font-semibold mb-2">Directions</h2>
            <ol className="list-decimal pl-6 space-y-2">
              {route.steps.map(({ instruction, metres }, index) => (
                <li key={index}>{instruction}{metres > 0 && ` for ${formatDistance(metres)}`}</li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}
