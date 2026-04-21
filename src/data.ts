export interface Shop {
  id: string;
  name: string;
  initials: string;
  address: string;
  distance: string;
  rating: number | null;
  coversAll: boolean;
  missingServices: string[];
  chips: string[];
  avatarGradient: string;
  isBestMatch?: boolean;
}

export const vehicle = {
  name: "2024 Ford Transit – Unit #O2",
  serviceCount: 3,
  servicesSummary: "Brake Pad Replacement, A/C Diagnostics, Oil & Filter Change",
  services: [
    { name: "Brake Pad Replacement", description: "Front brake pads worn below minimum" },
    { name: "A/C Diagnostics", description: "Refrigerant leak, no cold air" },
    { name: "Oil & Filter Change", description: "Routine maintenance, 7,500 mi interval" },
  ],
};

export const preferredShops: Shop[] = [
  {
    id: "p1",
    name: "Pep Boys",
    initials: "PB",
    address: "1580 Market St, San Francisco, CA 94102",
    distance: "1.8 mi",
    rating: 4.5,
    coversAll: true,
    missingServices: [],
    chips: ["Fast Turnaround"],
    avatarGradient: "#29b6f6",
    isBestMatch: true,
  },
  {
    id: "p2",
    name: "Pep Boys",
    initials: "PB",
    address: "8230 Pardee Dr, Oakland, CA 94621",
    distance: "4.2 mi",
    rating: 4.1,
    coversAll: false,
    missingServices: ["A/C Diagnostics"],
    chips: ["Fast Turnaround"],
    avatarGradient: "#755bff",
  },
  {
    id: "p3",
    name: "Pep Boys",
    initials: "PB",
    address: "925 Blossom Hill Rd, San Jose, CA 95123",
    distance: "7.6 mi",
    rating: 3.9,
    coversAll: false,
    missingServices: ["Brake Pad Replacement", "A/C Diagnostics"],
    chips: ["Fast Turnaround"],
    avatarGradient: "#4ab08f",
  },
];

export const marketplaceShops: Shop[] = [
  {
    id: "m1",
    name: "QuickFix Auto Center",
    initials: "QF",
    address: "123 Main St, San Francisco, CA 94102",
    distance: "2.3 mi",
    rating: 4.8,
    coversAll: true,
    missingServices: [],
    chips: ["Fast Turnaround"],
    avatarGradient: "#29b6f6",
    isBestMatch: true,
  },
  {
    id: "m2",
    name: "Auto Body Experience",
    initials: "ABE",
    address: "789 Oak Ave, Oakland, CA 94607",
    distance: "5.7 mi",
    rating: 4.5,
    coversAll: false,
    missingServices: ["A/C Diagnostics"],
    chips: ["Fast Turnaround"],
    avatarGradient: "#755bff",
  },
  {
    id: "m3",
    name: "Noelle's Shop",
    initials: "NS",
    address: "525 S Winchester Blvd, San Jose, CA 95128",
    distance: "2.0 mi",
    rating: null,
    coversAll: false,
    missingServices: ["Brake Pad Replacement", "A/C Diagnostics", "Oil & Filter Change"],
    chips: ["Fast Turnaround", "Rivian Certified"],
    avatarGradient: "#4ab08f",
  },
  {
    id: "m4",
    name: "Brake it Down Auto Repairs",
    initials: "BD",
    address: "1200 El Camino Real, Redwood City, CA 94063",
    distance: "7.3 mi",
    rating: 2.0,
    coversAll: false,
    missingServices: ["A/C Diagnostics"],
    chips: [],
    avatarGradient: "#2196f2",
  },
  {
    id: "m5",
    name: "Golden Gate Motors",
    initials: "GG",
    address: "2400 Lombard St, San Francisco, CA 94123",
    distance: "3.1 mi",
    rating: 4.3,
    coversAll: true,
    missingServices: [],
    chips: ["Fast Turnaround"],
    avatarGradient: "#e91e63",
  },
  {
    id: "m6",
    name: "Bay Auto Service",
    initials: "BA",
    address: "950 Marina Blvd, San Leandro, CA 94577",
    distance: "8.4 mi",
    rating: 3.7,
    coversAll: false,
    missingServices: ["Brake Pad Replacement"],
    chips: [],
    avatarGradient: "#ff7043",
  },
  {
    id: "m7",
    name: "Pacific Fleet Repair",
    initials: "PF",
    address: "3100 De La Cruz Blvd, Santa Clara, CA 95054",
    distance: "6.2 mi",
    rating: 4.6,
    coversAll: true,
    missingServices: [],
    chips: ["Fast Turnaround", "Rivian Certified"],
    avatarGradient: "#00897b",
  },
  {
    id: "m8",
    name: "Mission Auto Works",
    initials: "MA",
    address: "1850 Mission St, San Francisco, CA 94103",
    distance: "1.5 mi",
    rating: 4.1,
    coversAll: false,
    missingServices: ["A/C Diagnostics"],
    chips: ["Fast Turnaround"],
    avatarGradient: "#5c6bc0",
  },
  {
    id: "m9",
    name: "Peninsula Truck & Van",
    initials: "PT",
    address: "700 Veterans Blvd, South San Francisco, CA 94080",
    distance: "4.8 mi",
    rating: 3.9,
    coversAll: false,
    missingServices: ["Oil & Filter Change"],
    chips: [],
    avatarGradient: "#8d6e63",
  },
  {
    id: "m10",
    name: "Silicon Valley Fleet Care",
    initials: "SV",
    address: "4200 Great America Pkwy, Santa Clara, CA 95054",
    distance: "9.1 mi",
    rating: 4.7,
    coversAll: true,
    missingServices: [],
    chips: ["Fast Turnaround", "Rivian Certified"],
    avatarGradient: "#0288d1",
  },
  {
    id: "m11",
    name: "East Bay Collision Center",
    initials: "EB",
    address: "5600 International Blvd, Oakland, CA 94621",
    distance: "6.8 mi",
    rating: 3.5,
    coversAll: false,
    missingServices: ["Brake Pad Replacement", "A/C Diagnostics"],
    chips: [],
    avatarGradient: "#7b1fa2",
  },
];

export const existingRO = {
  roNumber: "RO-48291",
  created: "04/10/2026",
  shop: "QuickFix Auto Center",
  vehicle: "2024 Ford Transit – Unit #O2",
  services: "Tire Rotation, Coolant Flush, Spark Plug Replacement",
};

export const shopHours = [
  { day: "Monday", hours: "8:00 AM – 7:00 PM" },
  { day: "Tuesday", hours: "8:00 AM – 7:00 PM" },
  { day: "Wednesday", hours: "8:00 AM – 7:00 PM" },
  { day: "Thursday", hours: "8:00 AM – 7:00 PM" },
  { day: "Friday", hours: "8:00 AM – 7:00 PM" },
  { day: "Saturday", hours: "8:00 AM – 7:00 PM" },
  { day: "Sunday", hours: "9:30 AM – 7:00 PM" },
];
