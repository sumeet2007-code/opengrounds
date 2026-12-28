export interface AhmedabadLocality {
  name: string;
  zone:
    | "West Ahmedabad"
    | "North Ahmedabad"
    | "East Ahmedabad"
    | "South Ahmedabad"
    | "Central Ahmedabad";
  latitude: number;
  longitude: number;
}

export const AHMEDABAD_CENTER = {
  latitude: 23.0225,
  longitude: 72.5714,
  zoom: 12,
};

export const AHMEDABAD_LOCALITIES: AhmedabadLocality[] = [
  // WEST AHMEDABAD
  { name: "Navrangpura", zone: "West Ahmedabad", latitude: 23.0365, longitude: 72.5611 },
  { name: "University Area", zone: "West Ahmedabad", latitude: 23.0378, longitude: 72.5468 },
  { name: "Vastrapur", zone: "West Ahmedabad", latitude: 23.035, longitude: 72.5293 },
  { name: "Bodakdev", zone: "West Ahmedabad", latitude: 23.0394, longitude: 72.5125 },
  { name: "Thaltej", zone: "West Ahmedabad", latitude: 23.0497, longitude: 72.5015 },
  { name: "Satellite", zone: "West Ahmedabad", latitude: 23.0268, longitude: 72.5236 },
  { name: "Prahlad Nagar", zone: "West Ahmedabad", latitude: 23.012, longitude: 72.5082 },
  { name: "Paldi", zone: "West Ahmedabad", latitude: 23.0128, longitude: 72.5608 },
  { name: "Ambawadi", zone: "West Ahmedabad", latitude: 23.0218, longitude: 72.5462 },
  { name: "Ellisbridge", zone: "West Ahmedabad", latitude: 23.0247, longitude: 72.5705 },

  // NORTH AHMEDABAD
  { name: "Naranpura", zone: "North Ahmedabad", latitude: 23.0537, longitude: 72.5533 },
  { name: "Sabarmati", zone: "North Ahmedabad", latitude: 23.0764, longitude: 72.5877 },
  { name: "Motera", zone: "North Ahmedabad", latitude: 23.0919, longitude: 72.5968 },
  { name: "Chandkheda", zone: "North Ahmedabad", latitude: 23.1112, longitude: 72.5835 },
  { name: "Ranip", zone: "North Ahmedabad", latitude: 23.0751, longitude: 72.5681 },
  { name: "Gota", zone: "North Ahmedabad", latitude: 23.1008, longitude: 72.5405 },
  { name: "Sola", zone: "North Ahmedabad", latitude: 23.0725, longitude: 72.5179 },

  // EAST AHMEDABAD
  { name: "Nikol", zone: "East Ahmedabad", latitude: 23.0471, longitude: 72.6683 },
  { name: "Vastral", zone: "East Ahmedabad", latitude: 22.9998, longitude: 72.6669 },
  { name: "Bapunagar", zone: "East Ahmedabad", latitude: 23.0389, longitude: 72.6305 },
  { name: "Odhav", zone: "East Ahmedabad", latitude: 23.0215, longitude: 72.664 },
  { name: "Amraiwadi", zone: "East Ahmedabad", latitude: 23.0056, longitude: 72.6258 },

  // SOUTH AHMEDABAD
  { name: "Maninagar", zone: "South Ahmedabad", latitude: 22.9962, longitude: 72.6033 },
  { name: "Kankaria", zone: "South Ahmedabad", latitude: 23.0063, longitude: 72.6011 },
  { name: "Khokhra", zone: "South Ahmedabad", latitude: 22.9951, longitude: 72.6214 },
  { name: "Isanpur", zone: "South Ahmedabad", latitude: 22.9765, longitude: 72.5978 },
  { name: "Ghodasar", zone: "South Ahmedabad", latitude: 22.9749, longitude: 72.6126 },

  // CENTRAL AHMEDABAD
  { name: "Shahibaug", zone: "Central Ahmedabad", latitude: 23.0581, longitude: 72.5939 },
  { name: "Dudheshwar", zone: "Central Ahmedabad", latitude: 23.0445, longitude: 72.5838 },
  { name: "Kalupur", zone: "Central Ahmedabad", latitude: 23.0282, longitude: 72.5985 },
  { name: "Dariyapur", zone: "Central Ahmedabad", latitude: 23.0342, longitude: 72.5892 },
];

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function findLocalityCoords(localityName: string): { latitude: number; longitude: number } {
  const found = AHMEDABAD_LOCALITIES.find(
    (l) => l.name.toLowerCase() === localityName.trim().toLowerCase()
  );
  return found
    ? { latitude: found.latitude, longitude: found.longitude }
    : { latitude: AHMEDABAD_CENTER.latitude, longitude: AHMEDABAD_CENTER.longitude };
}
