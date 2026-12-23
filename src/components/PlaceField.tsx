"use client";
import { KeyboardEvent, useId, useState } from "react";
import { locations } from "../data/locations";
import { ILocation } from "../types";
import { searchPlaces } from "../utils/placeSearch";

interface Props {
  label: string;
  marker: "A" | "B";
  placeholder: string;
  /** The name of what is chosen now, or "" */
  value: string;
  onChoose: (place: ILocation) => void;
}

export default function PlaceField({ label, marker, placeholder, value, onChoose }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null); // null until the person types
  const [active, setActive] = useState(0);
  const matches = open ? searchPlaces(locations, typed ?? "") : [];

  const close = () => {
    setOpen(false);
    setTyped(null);
    setActive(0);
  };
  const choose = (place: ILocation) => {
    close();
    onChoose(place);
  };

  const move = (to: number) => {
    setActive(to);
    document.getElementById(`${id}-${to}`)?.scrollIntoView({ block: "nearest" });
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") return close();
    if (event.key === "Enter" && matches[active]) {
      event.preventDefault();
      return choose(matches[active].place);
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!open) return setOpen(true);
    if (matches.length) move((active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
  };

  return (
    <div className="relative flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className={`grid h-7 w-7 flex-none place-items-center rounded-full text-sm font-bold ${marker === "A" ? "bg-lagoon text-white" : "bg-danfo text-ink"}`}
      >
        {marker}
      </span>
      <label htmlFor={id} className="w-10 flex-none text-sm text-quiet">{label}</label>
      <input
        id={id}
        name={label.toLowerCase()}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && matches.length ? `${id}-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={typed ?? value}
        onFocus={(event) => {
          event.target.select();
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setTyped(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={handleKey}
        onBlur={close}
        className="-ml-2 h-12 w-full min-w-0 truncate rounded-lg px-2 bg-transparent text-base font-medium placeholder:font-normal placeholder:text-quiet"
      />

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={`Places for ${label.toLowerCase()}`}
          className="absolute inset-x-0 bottom-full z-20 mb-2 max-h-[38dvh] overflow-y-auto overscroll-contain rounded-xl bg-sheet p-1.5 text-ink shadow-xl md:bottom-auto md:top-full md:mb-0 md:mt-2"
        >
          {matches.map(({ place, alias }, index) => (
            <li
              key={place.id}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()} // keep the field focused until the click lands
              onClick={(event) => {
                (event.currentTarget.closest("div")?.querySelector("input") as HTMLInputElement).blur();
                choose(place);
              }}
              onMouseMove={() => setActive(index)}
              className={`flex min-h-11 cursor-pointer flex-col justify-center rounded-lg px-3 py-1.5 ${index === active ? "bg-danfo" : ""}`}
            >
              {place.name}
              {(alias || !place.position) && (
                <span className="text-sm">{[alias, !place.position && "Not on the map yet"].filter(Boolean).join(" · ")}</span>
              )}
            </li>
          ))}
          {!matches.length && <li className="px-3 py-2.5">No place matches “{typed}”. Try a shorter word, or tap the map.</li>}
        </ul>
      )}
    </div>
  );
}
