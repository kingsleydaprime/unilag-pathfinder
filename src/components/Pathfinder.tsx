"use client";
import { useCallback, useMemo, useState } from "react";
import { locations } from "../data/locations";
import { ILocation, RouteDetails, RouteStep } from "../types";
import { findRoute, network, pickablePoints } from "../utils/pathfinder";
import CampusMap from "./CampusMap";
import PlaceField from "./PlaceField";

type Side = "start" | "end";

const METRES_PER_MINUTE = 80; // a normal walking pace, about 4.8 km/h
const nameById = new Map(pickablePoints.map(({ id, name }) => [id, name]));

const formatDistance = (metres: number) =>
  metres < 1000 ? `${Math.max(10, Math.round(metres / 10) * 10)}\u00a0m` : `${(metres / 1000).toFixed(1)}\u00a0km`;
const formatTime = (metres: number) => `${Math.max(1, Math.round(metres / METRES_PER_MINUTE))}\u00a0min walk`;

/** The closest place of the same kind that we can route to. */
function findAlternative(wanted: ILocation, from: string): ILocation | undefined {
  const distance = ({ id }: ILocation) => (from ? findRoute(from, id)?.totalDistance ?? Infinity : 0);
  return locations
    .filter(({ id, type, position }) => position && type === wanted.type && id !== from)
    .sort((a, b) => distance(a) - distance(b))[0];
}

export default function Pathfinder() {
  const [ends, setEnds] = useState({ start: "", end: "" });
  const [missing, setMissing] = useState<{ side: Side; place: ILocation } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [plays, setPlays] = useState(0);
  const [stepsOpen, setStepsOpen] = useState(false);
  const { start, end } = ends;
  const route = useMemo(() => (start && end && start !== end ? findRoute(start, end) : null), [start, end]);

  const play = () => {
    setPlaying(true);
    setPlays((count) => count + 1);
  };
  const handlePlayed = useCallback(() => setPlaying(false), []);

  const update = (next: typeof ends) => {
    setEnds(next);
    setMissing(null);
    play();
  };

  const choose = (side: Side, place: ILocation) => {
    if (place.position) return update({ ...ends, [side]: place.id });
    setEnds({ ...ends, [side]: "" });
    setMissing({ side, place });
  };

  // First tap sets the start, second sets the destination, third starts again.
  const handlePick = (id: string) => {
    if (missing) update({ ...ends, [missing.side]: id });
    else if (!start) update({ start: id, end: end === id ? "" : end });
    else if (end) update({ start: id, end: "" });
    else if (id !== start) update({ start, end: id });
  };

  const nameOf = (side: Side) => (missing?.side === side ? missing.place.name : nameById.get(ends[side]) ?? "");

  return (
    <main className="relative flex h-dvh flex-col md:flex-row">
      <div className="min-h-0 flex-1 md:order-2">
        <CampusMap start={start} end={end} route={route} playing={playing} playNumber={plays} onPlayed={handlePlayed} onPick={handlePick} />
      </div>

      <section className="relative z-10 flex max-h-[65dvh] flex-none flex-col rounded-t-3xl bg-sheet px-4 shadow-[0_-6px_24px_rgb(12_43_56/0.14)] pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:order-1 md:h-full md:max-h-none md:w-[25rem] md:rounded-none md:px-6 md:pt-6">
        <h1 className={`mb-2 text-lg font-semibold md:not-sr-only md:mb-5 md:text-2xl ${route ? "sr-only" : ""}`} translate="no">UNILAG Pathfinder</h1>

        <div className="relative rounded-2xl bg-mist px-3 py-1">
          <div className="space-y-px pr-12">
            <PlaceField label="From" marker="A" placeholder="Where are you?" value={nameOf("start")} onChoose={(place) => choose("start", place)} />
            <PlaceField label="To" marker="B" placeholder="Where to?" value={nameOf("end")} onChoose={(place) => choose("end", place)} />
          </div>
          <button
            type="button"
            aria-label="Swap start and destination"
            disabled={!start && !end}
            onClick={() => update({ start: end, end: start })}
            className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-lagoon hover:bg-sheet disabled:text-quiet disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4" />
            </svg>
          </button>
        </div>

        {missing ? (
          <MissingPlace
            place={missing.place}
            alternative={findAlternative(missing.place, ends[missing.side === "end" ? "start" : "end"])}
            onChoose={(place) => choose(missing.side, place)}
          />
        ) : route ? (
          <Result route={route} playing={playing} stepsOpen={stepsOpen} onToggleSteps={() => setStepsOpen(!stepsOpen)} onPlay={play} onSkip={handlePlayed} />
        ) : (
          <p role="status" className="mt-3 text-quiet">
            {start && start === end
              ? "Your start and destination are the same. Choose a different one."
              : start && end
                ? "There’s no walking route between these two points. Try a nearby point on the map."
                : start
                  ? "Now tap where you’re going, or type it above."
                  : "Tap the map to set your start, or type it above."}
          </p>
        )}
      </section>
    </main>
  );
}

function MissingPlace({ place, alternative, onChoose }: { place: ILocation; alternative?: ILocation; onChoose: (place: ILocation) => void }) {
  return (
    <div role="status" className="mt-3">
      <p className="font-semibold">We don’t know where {place.name} is yet.</p>
      <p className="text-quiet">If you do, tap that spot on the map and we’ll use it.</p>
      {alternative && (
        <button type="button" onClick={() => onChoose(alternative)} className="mt-3 min-h-12 w-full rounded-xl bg-danfo px-4 font-semibold text-ink hover:bg-[#ffd451]">
          Use {alternative.name} instead
        </button>
      )}
    </div>
  );
}

interface ResultProps {
  route: RouteDetails;
  playing: boolean;
  stepsOpen: boolean;
  onToggleSteps: () => void;
  onPlay: () => void;
  onSkip: () => void;
}

function Result({ route, playing, stepsOpen, onToggleSteps, onPlay, onSkip }: ResultProps) {
  return (
    <div className="-mx-1 mt-3 min-h-0 overflow-y-auto overscroll-contain px-1 pb-1">
      <div role="status">
        <p className="flex items-baseline gap-3 text-lg">
          <strong className="text-[2.75rem] font-bold leading-none tabular-nums text-lagoon">{formatDistance(route.totalDistance)}</strong>
          {formatTime(route.totalDistance)}
        </p>
        <p className="mt-2 text-[0.9375rem] text-quiet">
          Dijkstra checked <span className="font-semibold tabular-nums text-ink">{route.pointsChecked}</span> of {network.size} points to find this.
        </p>
      </div>
      <div className="mt-3 flex gap-2.5">
        <button type="button" aria-expanded={stepsOpen} aria-controls="steps" onClick={onToggleSteps} className="min-h-12 flex-1 rounded-xl bg-danfo px-3 font-semibold text-ink hover:bg-[#ffd451] md:hidden">
          {stepsOpen ? "Hide steps" : "Show steps"}
        </button>
        <button type="button" onClick={playing ? onSkip : onPlay} className="min-h-12 flex-1 rounded-xl bg-mist px-3 font-semibold hover:bg-[#cfe3ea]">
          {playing ? "Skip the search" : "Replay the search"}
        </button>
      </div>
      <Stops steps={route.steps} open={stepsOpen} />
    </div>
  );
}

/** Directions as a bus line: a yellow road with a stop for each step. */
function Stops({ steps, open }: { steps: RouteStep[]; open: boolean }) {
  return (
    <ol id="steps" className={`mt-4 md:block ${open ? "" : "hidden"}`}>
      {steps.map(({ instruction, metres }, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={index} className="relative pb-4 pl-9 last:pb-1">
            {!last && <span aria-hidden="true" className="absolute bottom-0 left-[0.5625rem] top-3 w-1.5 translate-y-1 border-x border-ink bg-danfo" />}
            <span aria-hidden="true" className={`absolute left-0.5 top-1 h-5 w-5 rounded-full border-4 border-ink ${last ? "bg-danfo" : "bg-sheet"}`} />
            <span className="block font-medium">{instruction}</span>
            {metres > 0 && <span className="text-quiet tabular-nums">{formatDistance(metres)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
