import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const officesDetails: LocationBasicDetailsType[] = [
  {
    name: "Vice Chancellor's Office",
    commonName: "VC Office",
    icon: "🏛️"
  },
  {
    name: "Registry",
    commonName: "Registry",
    icon: "📋"
  },
  {
    name: "Student Affairs Office",
    commonName: "Student Affairs",
    icon: "🎓"
  },
  {
    name: "Security Office",
    commonName: "Security",
    icon: "🛡️"
  }
];

export const importantOffices = generateLocations({
  locations: officesDetails,
  locationType: "office",
  idType: "suffix"
});
