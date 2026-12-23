import { LocationBasicDetailsType } from "@/types";
import { generateLocations } from "@/utils/locationGenerator";

const banksDetails: LocationBasicDetailsType[] = [
  {
    name: 'Wema Bank',
    commonName: 'Wema',
    icon: '🏦',
    position: [6.51719, 3.38692]
  },
  {
    name: "First Bank",
    commonName: "First Bank",
    icon: '🏦',
    position: [6.51279, 3.39077]
  },
  {
    name: "Access Bank",
    commonName: "Access",
    icon: '🏦',
    position: [6.51875, 3.39182]
  }, 
  {
    name: "GTBank",
    commonName: "GT",
    icon: '🏦',
    position: [6.51712, 3.39784]
  },
  {
    name: "Zenith Bank",
    commonName: "Zenith",
    icon: '🏦'
  }
]

export const banks = generateLocations({
  locations: banksDetails,
  locationType: "bank",
  idType: "suffix",
  defaultIcon: "🏦"
})