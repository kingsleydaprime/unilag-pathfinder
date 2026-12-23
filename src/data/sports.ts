import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const sportDetails: LocationBasicDetailsType[] = [
  {
    name: "Sports Center",
    commonName: "Sports Center",
    icon: "🏐"
  },
  {
    name: "Swimming Pool",
    commonName: "Swimming Pool",
    icon: "🏊",
    position: [6.51717, 3.38993]
  },
  {
    name: "Tennis Court",
    commonName: "Tennis Court",
    icon: "🎾"
  }
]

export const sports = generateLocations({
  locations: sportDetails,
  locationType: "sports",
  idType: "suffix",
  idAddition: ""
});