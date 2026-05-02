export interface CrimeRecord {
  id: number;
  city: string;
  state: string;
  population: number;
  violentCrime: number;
  murder: number;
  robbery: number;
  assault: number;
  burglary: number;
  theft: number;
  vehicleTheft: number;
  year: number;
  lat: number;
  lng: number;
  cluster?: number;
}

const cities = [
  { city: "New York", state: "NY", lat: 40.71, lng: -74.01, pop: 8336817 },
  { city: "Los Angeles", state: "CA", lat: 34.05, lng: -118.24, pop: 3979576 },
  { city: "Chicago", state: "IL", lat: 41.88, lng: -87.63, pop: 2693976 },
  { city: "Houston", state: "TX", lat: 29.76, lng: -95.37, pop: 2320268 },
  { city: "Phoenix", state: "AZ", lat: 33.45, lng: -112.07, pop: 1680992 },
  { city: "Philadelphia", state: "PA", lat: 39.95, lng: -75.17, pop: 1584064 },
  { city: "San Antonio", state: "TX", lat: 29.42, lng: -98.49, pop: 1547253 },
  { city: "San Diego", state: "CA", lat: 32.72, lng: -117.16, pop: 1423851 },
  { city: "Dallas", state: "TX", lat: 32.78, lng: -96.80, pop: 1343573 },
  { city: "San Jose", state: "CA", lat: 37.34, lng: -121.89, pop: 1021795 },
  { city: "Austin", state: "TX", lat: 30.27, lng: -97.74, pop: 978908 },
  { city: "Jacksonville", state: "FL", lat: 30.33, lng: -81.66, pop: 949611 },
  { city: "Fort Worth", state: "TX", lat: 32.76, lng: -97.33, pop: 918915 },
  { city: "Columbus", state: "OH", lat: 39.96, lng: -82.99, pop: 905748 },
  { city: "Indianapolis", state: "IN", lat: 39.77, lng: -86.16, pop: 887642 },
  { city: "Charlotte", state: "NC", lat: 35.23, lng: -80.84, pop: 885708 },
  { city: "Seattle", state: "WA", lat: 47.61, lng: -122.33, pop: 737015 },
  { city: "Denver", state: "CO", lat: 39.74, lng: -104.99, pop: 727211 },
  { city: "Washington", state: "DC", lat: 38.91, lng: -77.04, pop: 689545 },
  { city: "Nashville", state: "TN", lat: 36.16, lng: -86.78, pop: 689447 },
  { city: "Detroit", state: "MI", lat: 42.33, lng: -83.05, pop: 639111 },
  { city: "Memphis", state: "TN", lat: 35.15, lng: -90.05, pop: 633104 },
  { city: "Portland", state: "OR", lat: 45.52, lng: -122.68, pop: 652503 },
  { city: "Las Vegas", state: "NV", lat: 36.17, lng: -115.14, pop: 641903 },
  { city: "Baltimore", state: "MD", lat: 39.29, lng: -76.61, pop: 585708 },
  { city: "Milwaukee", state: "WI", lat: 43.04, lng: -87.91, pop: 577222 },
  { city: "Albuquerque", state: "NM", lat: 35.08, lng: -106.65, pop: 564559 },
  { city: "Tucson", state: "AZ", lat: 32.22, lng: -110.97, pop: 542629 },
  { city: "Fresno", state: "CA", lat: 36.74, lng: -119.77, pop: 542107 },
  { city: "Sacramento", state: "CA", lat: 38.58, lng: -121.49, pop: 524943 },
  { city: "Miami", state: "FL", lat: 25.76, lng: -80.19, pop: 467963 },
  { city: "Atlanta", state: "GA", lat: 33.75, lng: -84.39, pop: 498715 },
  { city: "Kansas City", state: "MO", lat: 39.10, lng: -94.58, pop: 508090 },
  { city: "Omaha", state: "NE", lat: 41.26, lng: -95.94, pop: 486051 },
  { city: "Minneapolis", state: "MN", lat: 44.98, lng: -93.27, pop: 429954 },
  { city: "Cleveland", state: "OH", lat: 41.50, lng: -81.69, pop: 372624 },
  { city: "St. Louis", state: "MO", lat: 38.63, lng: -90.20, pop: 301578 },
  { city: "Oakland", state: "CA", lat: 37.80, lng: -122.27, pop: 433031 },
  { city: "Tampa", state: "FL", lat: 27.95, lng: -82.46, pop: 399700 },
  { city: "New Orleans", state: "LA", lat: 29.95, lng: -90.07, pop: 383997 },
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateCrimeData(): CrimeRecord[] {
  const rand = seededRandom(42);
  const records: CrimeRecord[] = [];
  let id = 1;

  for (const c of cities) {
    for (let year = 2018; year <= 2023; year++) {
      const factor = (0.5 + rand() * 1.5);
      const yearTrend = 1 + (year - 2020) * (rand() * 0.06 - 0.03);
      const popFactor = c.pop / 1000000;

      records.push({
        id: id++,
        city: c.city,
        state: c.state,
        population: Math.round(c.pop * (1 + (year - 2020) * 0.005)),
        violentCrime: Math.round(300 * factor * yearTrend * popFactor + rand() * 500),
        murder: Math.round(5 * factor * yearTrend * popFactor + rand() * 15),
        robbery: Math.round(80 * factor * yearTrend * popFactor + rand() * 200),
        assault: Math.round(200 * factor * yearTrend * popFactor + rand() * 300),
        burglary: Math.round(150 * factor * yearTrend * popFactor + rand() * 400),
        theft: Math.round(500 * factor * yearTrend * popFactor + rand() * 1000),
        vehicleTheft: Math.round(100 * factor * yearTrend * popFactor + rand() * 200),
        year,
        lat: c.lat,
        lng: c.lng,
      });
    }
  }

  return records;
}

export const crimeData = generateCrimeData();
