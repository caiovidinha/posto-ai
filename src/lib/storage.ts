import { Review } from "@/types";

const STORAGE_KEY = "posto-ai-reviews";

export function loadReviews(): Review[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored) as Review[];
  } catch {
    return [];
  }
}

export function saveReviews(reviews: Review[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

export function addReview(review: Review): Review[] {
  const reviews = loadReviews();
  reviews.unshift(review);
  saveReviews(reviews);
  return reviews;
}
