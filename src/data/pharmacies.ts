import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const pharmaciesDetails: LocationBasicDetailsType[] = [
  {
    name: "Unilag Pharmacy",
    commonName: "Unilag",
    icon: "💊",
    position: [6.51856, 3.39448]
  }
];

export const pharmacies = generateLocations({
  locations: pharmaciesDetails,
  locationType: "pharmacy",
  idType: "suffix"
});
