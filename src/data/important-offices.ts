import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const officesDetails: LocationBasicDetailsType[] = [
  {
    name: "Senate Building",
    commonName: "Senate Building",
    icon: "🏛️",
    aliases: ["Vice Chancellor's Office", "VC's Office", "Registry"],
    position: [6.51961, 3.39885]
  },
  {
    name: "CITS",
    commonName: "CITS",
    icon: "💻",
    aliases: ["Centre for Information Technology and Systems", "CITS Junction"],
    position: [6.51821, 3.39556],
    entrance: [6.5184, 3.39512] // on Kosoko Drive, across from the CITS bus stop
  },
  {
    name: "Student Affairs Office",
    commonName: "Student Affairs Office",
    icon: "🎓"
  },
  {
    name: "Security Office",
    commonName: "Security Office",
    icon: "🛡️"
  }
];

export const importantOffices = generateLocations({
  locations: officesDetails,
  locationType: "office",
  idType: "suffix",
  idAddition: ""
});
