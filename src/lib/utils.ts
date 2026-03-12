import { Review } from "@/types";

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

export function calculateAverage(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

export function getStationReviews(reviews: Review[], placeId: string): Review[] {
  return reviews.filter((r) => r.stationPlaceId === placeId);
}

export function getStationAverages(reviews: Review[], placeId: string) {
  const stationReviews = getStationReviews(reviews, placeId);
  const fuelRatings = stationReviews.map((r) => r.fuelRating);
  const serviceRatings = stationReviews.map((r) => r.serviceRating);
  const avgFuel = calculateAverage(fuelRatings);
  const avgService = calculateAverage(serviceRatings);
  const avgOverall = calculateAverage([...fuelRatings, ...serviceRatings]);
  const hasConvenience =
    stationReviews.length > 0
      ? stationReviews.filter((r) => r.hasConvenienceStore).length >
        stationReviews.length / 2
      : false;

  return {
    avgFuelRating: avgFuel,
    avgServiceRating: avgService,
    avgOverallRating: avgOverall,
    reviewCount: stationReviews.length,
    hasConvenienceStore: hasConvenience,
  };
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function distanceBetween(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
