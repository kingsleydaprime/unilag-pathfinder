export type LocationType =
  | 'hostel'
  | 'food'
  | 'hall'
  | 'busStop'
  | 'gate'
  | 'sports'
  | 'faculty'
  | 'department'
  | 'junction'
  | 'waypoint'
  | 'bank'
  | 'carPark'
  | 'office'
  | 'pharmacy';

/** Latitude, then longitude, in degrees. */
export type LatLng = [number, number];

export type LocationBasicDetailsType = Omit<ILocation, 'id' | 'type'>

export interface ILocation {
  id: string;
  name: string;
  commonName: string;
  /** Other names people search for, including offices inside the building. */
  aliases?: string[];
  type: LocationType;
  icon?: string;
  /** Where it really is. Left out until someone confirms it: never guess one. */
  position?: LatLng;
  /** Where the walkway to its entrance leaves the road, when that isn't the nearest road. */
  entrance?: LatLng;
}

/** One stretch of road between two junctions, from OpenStreetMap. */
export interface Road {
  from: number;
  to: number;
  name?: string;
  kind: string;
  oneway?: boolean; // for vehicles
  points: LatLng[];
}

export interface RoadLink {
  to: string;
  metres: number;
  points: LatLng[];
  name?: string;
}

/** Each junction or place, with the roads leading out of it. */
export type RoadNetwork = Map<string, RoadLink[]>;

export interface RouteStep {
  instruction: string;
  metres: number;
}

/** A road Dijkstra walked along, and how far from the start it was at the time. */
export interface SearchedRoad {
  points: LatLng[];
  startsAt: number;
  metres: number;
}

export interface RouteDetails {
  points: LatLng[];
  steps: RouteStep[];
  totalDistance: number;
  searched: SearchedRoad[];
  pointsChecked: number;
}
