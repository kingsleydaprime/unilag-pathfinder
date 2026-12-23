"use client";
import { MouseEvent, useEffect, useRef, useState } from "react";
import { LatLng } from "../types";
import { createProjection } from "../utils/geo";
import { pickablePoints, roads } from "../utils/pathfinder";

// The drawing is in metres. "Zoom" is how many screen pixels one metre gets.
const ZOOMS = [0.25, 0.4, 0.7, 1.2];
const PLACE_BONUS = 14; // pixels: a tap near a place picks it over a nearby junction

const { project, width, height } = createProjection(roads.flatMap(({ points }) => points), 60);
const toPath = (points: LatLng[]) =>
  points.map(project).map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const roadPaths = roads.map((road) => ({ path: toPath(road.points), main: road.name === "University Road" }));
const pins = pickablePoints.map((point) => ({ ...point, ...project(point.position) }));

interface Props {
  start: string;
  end: string;
  route: LatLng[] | null;
  onPick: (id: string) => void;
}

export default function CampusMap({ start, end, route, onPick }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const zoom = ZOOMS[zoomLevel];
  const px = (pixels: number) => pixels / zoom; // a size that looks the same at every zoom

  // Keep the route, or else the campus gate, in the middle.
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const focus = route ? route.map(project) : pins.filter(({ id }) => id === (start || "main-gate"));
    const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
    box.scrollTo({
      left: middle(focus.map(({ x }) => x)) * zoom - box.clientWidth / 2,
      top: middle(focus.map(({ y }) => y)) * zoom - box.clientHeight / 2,
    });
    // Picking a start shouldn't move the map under your finger, so `start` is left out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, zoom]);

  const handleClick = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const gap = (pin: (typeof pins)[number]) =>
      Math.hypot(pin.x * zoom - x, pin.y * zoom - y) - (pin.isPlace ? PLACE_BONUS : 0);
    onPick(pins.reduce((best, pin) => (gap(pin) < gap(best) ? pin : best)).id);
  };

  const zoomButton = (label: string, sign: string, change: number) => (
    <button
      type="button"
      aria-label={label}
      disabled={!ZOOMS[zoomLevel + change]}
      onClick={() => setZoomLevel(zoomLevel + change)}
      className="h-11 w-11 rounded-lg border bg-white text-xl text-gray-900 disabled:opacity-40"
    >
      {sign}
    </button>
  );

  const routePath = route && toPath(route);

  return (
    <div className="relative">
      <div ref={scroller} className="h-[60vh] min-h-80 overflow-auto rounded-xl border bg-[#f4f1ea]">
        <svg
          width={width * zoom}
          height={height * zoom}
          viewBox={`0 0 ${width} ${height}`}
          onClick={handleClick}
          role="img"
          aria-label="Map of UNILAG roads. You can also choose places from the lists."
          className="block max-w-none cursor-pointer"
        >
          <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
            <path d={roadPaths.map(({ path }) => path).join("")} stroke="#c9c2b4" strokeWidth={px(6)} />
            <path d={roadPaths.map(({ path }) => path).join("")} strokeWidth={px(4)} />
            <path d={roadPaths.filter(({ main }) => main).map(({ path }) => path).join("")} stroke="#f2c14e" strokeWidth={px(5)} />
          </g>

          {routePath && (
            <g>
              <path d={routePath} fill="none" stroke="#1d4ed8" strokeWidth={px(6)} strokeLinecap="round" strokeLinejoin="round" />
              <circle key={routePath} r={px(7)} fill="#1d4ed8" stroke="#fff" strokeWidth={px(2)} className="motion-reduce:hidden">
                <animateMotion path={routePath} dur="6s" repeatCount="indefinite" />
              </circle>
            </g>
          )}

          {pins.map(({ id, x, y, name, isPlace }) => {
            const chosen = id === start ? "A" : id === end ? "B" : "";
            if (!isPlace && !chosen) return <circle key={id} cx={x} cy={y} r={px(1.5)} fill="#8a8375" />;
            return (
              <g key={id}>
                <circle cx={x} cy={y} r={px(chosen ? 11 : 6)} fill={chosen ? "#b91c1c" : "#1f2937"} stroke="#fff" strokeWidth={px(2)} />
                {chosen && (
                  <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={px(12)} fontWeight="bold" fill="#fff">{chosen}</text>
                )}
                <text
                  x={x} y={y - px(chosen ? 15 : 10)} textAnchor="middle" fontSize={px(12)} fill="#1f2937"
                  stroke="#f4f1ea" strokeWidth={px(3)} paintOrder="stroke"
                >
                  {name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="absolute right-4 top-4 flex flex-col gap-2">
        {zoomButton("Zoom in", "+", 1)}
        {zoomButton("Zoom out", "−", -1)}
      </div>
      <p className="mt-1 text-xs">
        Road data ©{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>
      </p>
    </div>
  );
}
