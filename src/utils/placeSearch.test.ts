import { describe, expect, it } from "vitest";
import { locations } from "../data/locations";
import { searchPlaces } from "./placeSearch";

const ids = (typed: string) => searchPlaces(locations, typed).map(({ place }) => place.id);

describe("place search", () => {
  it("lists everything when nothing is typed, places we can route to first", () => {
    const found = searchPlaces(locations, "").map(({ place }) => Boolean(place.position));
    expect(found).toHaveLength(locations.length);
    expect(found.lastIndexOf(true)).toBeLessThan(found.indexOf(false));
  });

  it("finds a building by its other names", () => {
    expect(ids("registry")).toEqual(["senate-building"]);
    expect(ids("vcs office")).toEqual(["senate-building"]);
    expect(ids("VC’s")).toEqual(["senate-building"]);
    expect(ids("jelili")).toEqual(["multi-purpose-hall"]);
    expect(ids("cits junction")).toEqual(["cits"]);
    expect(ids("item7")).toEqual(["item-7-go"]);
    expect(ids("item 7")).toEqual(["item-7-go"]);
    expect(ids("information technology")).toEqual(["cits"]);
    expect(ids("cits")[0]).toBe("cits"); // the building we can route to, before its bus stop
  });

  it("copes with word order, British spelling and capitals", () => {
    expect(ids("SCIENCE faculty")).toContain("faculty-of-science");
    expect(ids("sports centre")).toContain("sports-center");
  });

  it("returns nothing for nonsense", () => {
    expect(ids("zzz")).toEqual([]);
  });
});
