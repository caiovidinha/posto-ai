export interface Station {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  photoUrl?: string;
  hasConvenienceStore: boolean;
  avgFuelRating: number;
  avgServiceRating: number;
  avgOverallRating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  stationPlaceId: string;
  userName: string;
  userAvatar: string;
  fuelRating: number;
  serviceRating: number;
  hasConvenienceStore: boolean;
  comment: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  reviewCount: number;
}

export interface Filters {
  minRating: number;
  hasConvenience: boolean | null;
  fuelType: string;
  maxDistance: number;
  searchQuery: string;
}
