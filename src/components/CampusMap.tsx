"use client";
import { CSSProperties, memo, PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { LatLng, RouteDetails } from "../types";
import { createProjection } from "../utils/geo";
import { fitTo, placeLabels, Point, Size, View, zoomBy } from "../utils/mapView";
import { pickablePoints, roads } from "../utils/pathfinder";

const SEARCH_SECONDS = 2.2; // how long Dijkstra takes to spread across the map
const ROUTE_SECONDS = 0.7;
const TAP_SLOP = 8; // pixels a finger can wobble and still count as a tap
const CONTROLS_WIDTH = 60; // pixels kept clear for the buttons on the right
const PLACE_BONUS = 14; // pixels: a tap near a place picks it over a nearby junction

const { project } = createProjection(roads.flatMap(({ points }) => points), 0);
const toPath = (points: LatLng[]) =>
  points.map(project).map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const allRoads = roads.map(({ points }) => toPath(points)).join("");
const mainRoad = roads.filter(({ name }) => name === "University Road").map(({ points }) => toPath(points)).join("");
const pins = pickablePoints.map((point) => ({ ...point, at: project(point.position) }));
const places = pins.filter(({ isPlace }) => isPlace);

const thickness = (pixels: number, more?: CSSProperties) => ({ "--thickness": pixels, ...more }) as CSSProperties;

const Roads = memo(function Roads() {
  return (
    <>
      <path d={allRoads} className="road stroke-road" />
      <path d={mainRoad} className="road stroke-road-main" style={thickness(5)} />
    </>
  );
});

/** Dijkstra spreading out from the start, then the shortest path on top. */
const Search = memo(function Search({ route, playing, onDone }: { route: RouteDetails; playing: boolean; onDone: () => void }) {
  const seconds = (metres: number) => (metres / route.totalDistance) * SEARCH_SECONDS;
  const draws = playing ? "draws" : "";
  return (
    <>
      {route.searched.map(({ points, startsAt, metres }, index) => (
        <path
          key={index}
          d={toPath(points)}
          pathLength={1}
          className={`road stroke-wave ${draws}`}
          style={{ animationDuration: `${seconds(metres)}s`, animationDelay: `${seconds(startsAt)}s` }}
        />
      ))}
      {/* The route is a wide dark line with a yellow one on top, so it stands out on a light map. */}
      {([["stroke-ink", 10], ["stroke-danfo", 5.5]] as const).map(([colour, width]) => (
        <path
          key={colour}
          d={toPath(route.points)}
          pathLength={1}
          className={`road ${colour} ${draws}`}
          style={thickness(width, { animationDuration: `${ROUTE_SECONDS}s`, animationDelay: `${SEARCH_SECONDS}s` })}
          onAnimationEnd={onDone}
        />
      ))}
    </>
  );
});

interface Props {
  start: string;
  end: string;
  route: RouteDetails | null;
  playing: boolean;
  /** Goes up on every play, so the search starts again from the beginning. */
  playNumber: number;
  onPlayed: () => void;
  onPick: (id: string) => void;
}

export default function CampusMap({ start, end, route, playing, playNumber, onPlayed, onPick }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [view, setView] = useState<View | null>(null);
  const fingers = useRef(new Map<number, Point>());
  const travelled = useRef(0);

  useEffect(() => {
    const element = box.current!;
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const showAll = useMemo(
    () => () => size && setView(fitTo(route ? route.points.map(project) : places.map(({ at }) => at), { ...size, width: size.width - CONTROLS_WIDTH }, 44)),
    [route, size]
  );
  useEffect(() => void showAll(), [showAll]);

  // React can't block page zoom from a wheel event, so this listener is added by hand.
  useEffect(() => {
    const element = box.current!;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const edge = element.getBoundingClientRect();
      const around = { x: event.clientX - edge.left, y: event.clientY - edge.top };
      setView((now) => now && zoomBy(now, Math.exp(-event.deltaY * 0.0015), around));
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, []);

  const spot = (event: PointerEvent): Point => {
    const edge = box.current!.getBoundingClientRect();
    return { x: event.clientX - edge.left, y: event.clientY - edge.top };
  };

  const handleDown = (event: PointerEvent) => {
    if (fingers.current.size === 0) travelled.current = 0;
    fingers.current.set(event.pointerId, spot(event));
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleMove = (event: PointerEvent) => {
    const before = fingers.current.get(event.pointerId);
    if (!before) return;
    const now = spot(event);
    fingers.current.set(event.pointerId, now);
    travelled.current += Math.hypot(now.x - before.x, now.y - before.y);
    if (fingers.current.size === 1) {
      if (travelled.current < TAP_SLOP) return;
      setView((old) => old && { ...old, x: old.x + now.x - before.x, y: old.y + now.y - before.y });
      return;
    }
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)![1];
    const gap = (point: Point) => Math.max(Math.hypot(point.x - other.x, point.y - other.y), 1);
    setView((old) => old && zoomBy(old, gap(now) / gap(before), other));
  };

  const handleUp = (event: PointerEvent) => {
    const alone = fingers.current.size === 1;
    if (!fingers.current.delete(event.pointerId) || event.type === "pointercancel") return;
    if (!alone) travelled.current = Infinity; // the end of a pinch isn't a tap
    if (!view || travelled.current >= TAP_SLOP) return;
    const { x, y } = spot(event);
    const gap = ({ at, isPlace }: (typeof pins)[number]) =>
      Math.hypot(at.x * view.scale + view.x - x, at.y * view.scale + view.y - y) - (isPlace ? PLACE_BONUS : 0);
    onPick(pins.reduce((best, pin) => (gap(pin) < gap(best) ? pin : best)).id);
  };

  const onScreen = ({ x, y }: Point, { scale, x: left, y: top }: View) => ({ x: x * scale + left, y: y * scale + top });
  const chosen = [start, end].flatMap((id) => pins.filter((pin) => pin.id === id));
  const shown = view && [...chosen, ...places.filter((pin) => !chosen.includes(pin))].map((pin) => ({
    id: pin.id, text: pin.name, at: onScreen(pin.at, view), big: chosen.includes(pin),
  }));

  const control = "grid h-11 w-11 place-items-center rounded-xl bg-sheet text-ink shadow-md hover:bg-danfo";
  const zoomFromMiddle = (factor: number) => () =>
    size && setView((now) => now && zoomBy(now, factor, { x: size.width / 2, y: size.height / 2 }));

  return (
    <div className="relative h-full w-full overflow-hidden bg-land">
      <div
        ref={box}
        className="absolute inset-0 cursor-pointer touch-none select-none"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      >
        {view && size && shown && (
          <svg width="100%" height="100%" role="img" aria-label="Map of UNILAG roads. You can also choose places by typing.">
            <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`} style={{ "--unit": 1 / view.scale } as CSSProperties}>
              <Roads />
              {route && <Search key={playNumber} route={route} playing={playing} onDone={onPlayed} />}
            </g>
            {shown.filter(({ big }) => !big).map(({ id, at }) => (
              <circle key={id} cx={at.x} cy={at.y} r={5} className="fill-ink stroke-land" strokeWidth={2} />
            ))}
            {[[end, "B"], [start, "A"]].map(([id, letter]) => {
              const at = shown.find((pin) => pin.id === id)?.at;
              return at && (
                <g key={letter} transform={`translate(${at.x} ${at.y})`}>
                  <circle r={13} strokeWidth={3} className={`stroke-ink ${letter === "A" ? "fill-lagoon" : "fill-danfo"}`} />
                  <text textAnchor="middle" dy="0.35em" className={`text-sm font-bold ${letter === "A" ? "fill-white" : "fill-ink"}`}>{letter}</text>
                </g>
              );
            })}
            {placeLabels(shown, size, [[size.width - CONTROLS_WIDTH, 0, size.width, 172]]).map(({ id, text, big, spot: { x, y } }) => (
              <text
                key={id} x={x} y={y} textAnchor="middle" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round"
                className={`fill-ink stroke-land font-medium ${big ? "text-sm" : "text-[13px]"}`}
              >
                {text}
              </text>
            ))}
          </svg>
        )}
      </div>

      <div className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex flex-col gap-2">
        {[
          ["Zoom in", "M12 5v14M5 12h14", zoomFromMiddle(1.6)],
          ["Zoom out", "M5 12h14", zoomFromMiddle(1 / 1.6)],
          [route ? "Show the whole route" : "Show the whole campus", "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", showAll],
        ].map(([label, icon, action]) => (
          <button key={icon as string} type="button" aria-label={label as string} onClick={action as () => void} className={control}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icon as string} />
            </svg>
          </button>
        ))}
      </div>
      <p className="absolute bottom-1.5 left-3 text-xs text-quiet">
        Roads © <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">OpenStreetMap contributors</a>
      </p>
    </div>
  );
}
