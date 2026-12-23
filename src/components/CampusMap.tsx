"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ILocation, LatLng } from "../types";

const CAMPUS_CENTRE: LatLng = [6.5165, 3.3925];
const WALK_MILLISECONDS = 6000;

interface Props {
  places: ILocation[];
  route: LatLng[] | null;
}

export default function CampusMap({ places, route }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    const created = L.map(container.current!).setView(CAMPUS_CENTRE, 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(created);
    map.current = created;
    return () => {
      created.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    const markers = L.layerGroup(
      places.map((place) =>
        L.circleMarker(place.position!, { radius: 7, color: "#fff", weight: 2, fillColor: "#1d4ed8", fillOpacity: 1 })
          .bindTooltip(place.name)
      )
    ).addTo(map.current);
    return () => {
      markers.remove();
    };
  }, [places]);

  useEffect(() => {
    if (!map.current || !route?.length) return;
    const line = L.polyline(route, { color: "#dc2626", weight: 5 });
    const walker = L.circleMarker(route[0], { radius: 9, color: "#fff", weight: 3, fillColor: "#dc2626", fillOpacity: 1 });
    const layers = L.layerGroup([line, walker]).addTo(map.current);
    map.current.fitBounds(line.getBounds(), { padding: [30, 30] });

    // Move the walker at a steady pace along the real shape of the route.
    const ends: number[] = [0];
    for (let i = 1; i < route.length; i++) ends.push(ends[i - 1] + L.latLng(route[i - 1]).distanceTo(route[i]));
    const total = ends[ends.length - 1];
    let frame = 0;
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now;
      const progress = Math.min((now - began) / WALK_MILLISECONDS, 1);
      const walked = progress * total;
      const next = Math.max(1, ends.findIndex((end) => end >= walked));
      const [a, b] = [route[next - 1], route[next]];
      const share = (walked - ends[next - 1]) / (ends[next] - ends[next - 1] || 1);
      walker.setLatLng([a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    if (total > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      layers.remove();
    };
  }, [route]);

  // "isolate" keeps Leaflet's high z-index values inside the map.
  return <div ref={container} className="isolate h-[60vh] min-h-80 w-full rounded-xl" />;
}
