export interface User {
  id: string;
  name: string;
  email: string;
  parkingPass: 'orange' | 'gold';
  favorites: string[];
}

export interface StudySpot {
  id: string;
  name: string;
  building: string;
  type: 'quiet' | 'group' | 'computer' | 'private';
  capacity: number;
  currentOccupancy: number;
  amenities: string[];
  status: 'available' | 'full' | 'closed';
  popularity: number; // 0-100
}

export interface Reservation {
  id: string;
  userId: string;
  spotId: string;
  startTime: string;
  endTime: string;
  status: 'active' | 'completed' | 'cancelled';
}

export const BUILDINGS = ["Library Building", "Student Union", "Engineering Building", "Science Building"];

export type BuildingCategory = 'library' | 'academic' | 'student' | 'engineering';

export interface Building {
  id: string;
  name: string;
  shortName: string;
  coords: [number, number];
  spotsAvailable: number;
  totalSpots: number;
  category: BuildingCategory;
}

export const UTD_BUILDINGS: Building[] = [
  {
    id: 'mcdermott',
    name: 'McDermott Library',
    shortName: 'Library',
    coords: [32.98745, -96.74841],
    spotsAvailable: 12,
    totalSpots: 15,
    category: 'library',
  },
  {
    id: 'jsom',
    name: 'Jindal School of Management',
    shortName: 'JSOM',
    coords: [32.98650, -96.75220],
    spotsAvailable: 8,
    totalSpots: 10,
    category: 'academic',
  },
  {
    id: 'ecss',
    name: 'Engineering & Computer Science South',
    shortName: 'ECSS',
    coords: [32.98567, -96.75080],
    spotsAvailable: 5,
    totalSpots: 8,
    category: 'engineering',
  },
  {
    id: 'ecsn',
    name: 'Engineering & Computer Science North',
    shortName: 'ECSN',
    coords: [32.98680, -96.75095],
    spotsAvailable: 3,
    totalSpots: 6,
    category: 'engineering',
  },
  {
    id: 'su',
    name: 'Student Union',
    shortName: 'SU',
    coords: [32.98494, -96.74820],
    spotsAvailable: 7,
    totalSpots: 12,
    category: 'student',
  },
  {
    id: 'ssb',
    name: 'Student Services Building',
    shortName: 'SSB',
    coords: [32.98632, -96.74975],
    spotsAvailable: 4,
    totalSpots: 6,
    category: 'student',
  },
  {
    id: 'cb3',
    name: 'Classroom Building 3',
    shortName: 'CB3',
    coords: [32.98503, -96.74705],
    spotsAvailable: 0,
    totalSpots: 8,
    category: 'academic',
  },
];

export const MOCK_SPOTS: StudySpot[] = [
  { id: '1', name: 'Library Quiet Room', building: 'Library Building', type: 'quiet', capacity: 20, currentOccupancy: 15, amenities: ['Outlets', 'Silent Zone'], status: 'available', popularity: 95 },
  { id: '2', name: 'Student Union Study Hall', building: 'Student Union', type: 'group', capacity: 50, currentOccupancy: 38, amenities: ['Whiteboard', 'Food Nearby'], status: 'available', popularity: 85 },
  { id: '3', name: 'Engineering Building Lab', building: 'Engineering Building', type: 'computer', capacity: 30, currentOccupancy: 15, amenities: ['PC', 'Dual Monitor'], status: 'available', popularity: 70 },
  { id: '4', name: 'Science Building Study Area', building: 'Science Building', type: 'group', capacity: 15, currentOccupancy: 5, amenities: ['Charging Stations'], status: 'available', popularity: 60 },
  { id: '5', name: 'Computer Lab A', building: 'Engineering Building', type: 'computer', capacity: 25, currentOccupancy: 22, amenities: ['Linux Terminal'], status: 'available', popularity: 50 },
  { id: '6', name: 'Quiet Alcove 3rd Floor', building: 'Library Building', type: 'quiet', capacity: 8, currentOccupancy: 8, amenities: ['Privacy Slats'], status: 'full', popularity: 90 },
];

export const PEAK_HOURS_DATA = [
  { time: '8 AM', value: 5 },
  { time: '9 AM', value: 12 },
  { time: '10 AM', value: 18 },
  { time: '11 AM', value: 25 },
  { time: 'noon', value: 35 },
  { time: '1 PM', value: 30 },
  { time: '2 PM', value: 32 },
  { time: '3 PM', value: 38 },
  { time: '4 PM', value: 28 },
  { time: '5 PM', value: 20 },
  { time: '6 PM', value: 18 },
  { time: '7 PM', value: 15 },
  { time: '8 PM', value: 12 },
  { time: '9 PM', value: 8 },
  { time: '10 PM', value: 2 },
];
