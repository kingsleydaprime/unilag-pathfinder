import { ILocation, LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const facultiesBasicDetails: LocationBasicDetailsType[] = [
  {
    name: "Faculty of Science",
    commonName: "Science",
    icon: "🔬",
    position: [6.51525, 3.39937]
  },
  {
    name: "Faculty of Arts",
    commonName: "Arts",
    icon: "🎨"
  },
  {
    name: "Faculty of Engineering",
    commonName: "Engineering",
    icon: "🔧",
    position: [6.5178, 3.39965]
  },
  {
    name: "Faculty of Environmental Science",
    commonName: "Environmental Science",
    icon: "🌳",
    position: [6.51789, 3.38728]
  },
  {
    name: "Faculty of Education",
    commonName: "Education",
    icon: "📚",
    position: [6.51638, 3.3859]
  },
  {
    name: "Faculty of Law",
    commonName: "Law",
    icon: "👨‍⚖️",
    position: [6.52052, 3.39897]
  },
  {
    name: "Faculty of Management Science",
    commonName: "Management Science",
    icon: "💼",
    position: [6.52069, 3.39958]
  }
]

export const faculties: ILocation[] = generateLocations({
  locations: facultiesBasicDetails,
  locationType: "faculty",
  idType: "prefix",
  defaultIcon: "🏫",
  idAddition: "faculty-of"
})
