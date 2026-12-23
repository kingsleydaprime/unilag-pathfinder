import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const busStopsDetails: LocationBasicDetailsType[] = [
  {
    name: "Education Bus Stop",
    commonName: "Education",
    icon: "🚏",
    position: [6.51752, 3.38609] // on University Road, level with the Faculty of Education
  },
  {
    name: "Sports Center Bus Stop",
    commonName: "Sports Center",
    icon: "🚏",
    position: [6.51787, 3.38916] // on University Road, 35 m towards the Main Gate from the Swimming Pool
  },
  {
    name: "New Hall Bus Stop",
    commonName: "New Hall",
    icon: "🚏",
    position: [6.51914, 3.39259] // on University Road, level with New Hall
  },
  {
    name: "CITS Bus Stop",
    commonName: "CITS",
    icon: "🚏",
    aliases: ["Unilag Shuttle Bus Station"],
    position: [6.51842, 3.39484]
  }
]

export const busStops = generateLocations({
  locations: busStopsDetails,
  locationType: "busStop",
  idType: "suffix",
  idAddition: "bus-stop"
});