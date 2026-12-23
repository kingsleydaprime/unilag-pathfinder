import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const busStopsDetails: LocationBasicDetailsType[] = [
  {
    name: "Education Bus Stop",
    commonName: "Education",
    icon: "🚏"
  },
  {
    name: "Sports Center Bus Stop",
    commonName: "Sports Center",
    icon: "🚏"
  },
  {
    name: "New Hall Bus Stop",
    commonName: "New Hall",
    icon: "🚏"
  },
  {
    name: "CITS Bus Stop",
    commonName: "CITS",
    icon: "🚏"
  }
]

export const busStops = generateLocations({
  locations: busStopsDetails,
  locationType: "busStop",
  idType: "suffix",
  idAddition: "bus-stop"
});