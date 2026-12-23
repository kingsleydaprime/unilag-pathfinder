import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const junctionsDetails: LocationBasicDetailsType[] = [
  {
    name: "Education Junction",
    commonName: "Education",
    icon: "T"
  },
  {
    name: "Sports Center Junction",
    commonName: "Sports Center",
    icon: "T"
  },
  {
    name: "New Hall Junction",
    commonName: "New Hall",
    icon: "T"
  },
  {
    name: "Ecobank Junction",
    commonName: "Ecobank",
    icon: "T"
  },
  {
    name: "CITS Junction",
    commonName: "CITS",
    icon: "T", 
  }
];

export const junctions = generateLocations({
  locations: junctionsDetails,
  locationType: "junction",
  idType: "suffix"
});