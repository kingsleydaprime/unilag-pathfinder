import { ILocation, LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const hallsBasicDetails: LocationBasicDetailsType[] = [
  {
    name: "Multi Purpose Hall",
    commonName: "Multi Purpose",
    icon: "🏫",
    position: [6.51675, 3.3874]
  },
  {
    name: "Jelili Adebisi Hall",
    commonName: "Jelili Adebisi",
    icon: "🏫"
  },
  {
    name: "New Hall",
    commonName: "New Hall",
    icon: "🏫",
    position: [6.51997, 3.3926]
  }
]

export const halls: ILocation[] = generateLocations({
  locations: hallsBasicDetails,
  locationType: "hall",
  idType: "suffix",
  defaultIcon: "🏫"
})
