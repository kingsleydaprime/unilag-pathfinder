import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const foodDetails: LocationBasicDetailsType[] = [
  {
    name: "Item 7 Go",
    commonName: "Item 7 Go",
    aliases: ["Item7Go", "Item Seven Go"],
    icon: "🍽️",
    position: [6.51842, 3.39472] // the 3rd building after Unilag Pharmacy, before the CITS bus stop
  }
];

export const food = generateLocations({
  locations: foodDetails,
  locationType: "food",
  idType: "suffix",
  idAddition: ""
});
