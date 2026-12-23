import { ILocation } from "../types";

export interface PlaceMatch {
  place: ILocation;
  /** The other name that matched, when it wasn't the main one. */
  alias?: string;
}

const simplify = (text: string) =>
  text.toLowerCase().replace(/['’.]/g, "").replace(/centre/g, "center").replace(/[^a-z0-9]+/g, " ").trim();

/** Every typed word must start a word in the name. Places we can route to come first. */
export function searchPlaces(places: ILocation[], typed: string): PlaceMatch[] {
  const words = simplify(typed).split(" ").filter(Boolean);
  const matches = (name: string) => {
    const parts = simplify(name).split(" ");
    return words.every((word) => parts.some((part) => part.startsWith(word)));
  };

  return places
    .flatMap((place): PlaceMatch[] => {
      if (matches(place.name)) return [{ place }];
      const alias = [place.commonName, ...(place.aliases ?? [])].find(matches);
      return alias ? [{ place, alias }] : [];
    })
    .sort((a, b) => Number(!a.place.position) - Number(!b.place.position) || a.place.name.localeCompare(b.place.name));
}
