"use client";
import dynamic from "next/dynamic";
import { FormEvent, useState } from "react";
import { locations } from "../data/locations";
import { RouteDetails } from "../types";
import { findRoute } from "../utils/pathfinder";

// Leaflet needs a real browser window, so it can't run on the server.
const CampusMap = dynamic(() => import("./CampusMap"), {
  ssr: false,
  loading: () => <div className="h-[60vh] min-h-80 w-full rounded-xl bg-gray-100 dark:bg-gray-800" />,
});

const places = locations.filter(({ position }) => position);
const formatDistance = (metres: number) =>
  metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`;

export default function Map() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [route, setRoute] = useState<RouteDetails | null>(null);
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = start === end ? null : findRoute(start, end);
    setRoute(found);
    if (start === end) setMessage("Choose two different places.");
    else setMessage(found ? "" : "There's no route between these places yet.");
  };

  const picker = (label: string, value: string, onChange: (id: string) => void) => (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="flex-1 p-2 border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white"
      required
    >
      <option value="">{label}</option>
      {places.map(({ id, name }) => (
        <option key={id} value={id}>{name}</option>
      ))}
    </select>
  );

  return (
    <main className="container mx-auto p-4 space-y-6">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
        {picker("Select start point", start, setStart)}
        {picker("Select destination", end, setEnd)}
        <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
          Find Path
        </button>
      </form>

      <p role="status" className="empty:hidden">{message}</p>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-2/3">
          <CampusMap places={places} route={route?.points ?? null} />
        </div>
        {route && (
          <section className="lg:w-1/3">
            <h2 className="text-lg font-semibold mb-2">Directions: {formatDistance(route.totalDistance)}</h2>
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
