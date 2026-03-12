"use client";

import { useEffect, useState, useCallback } from "react";
import { Station } from "@/types";
import { MOCK_STATIONS, MOCK_REVIEWS } from "@/data/mock-data";
import { getStationAverages } from "@/lib/utils";
import { loadReviews } from "@/lib/storage";

export function usePlaces(map: google.maps.Map | null, isMapLoaded: boolean) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  const loadMockStations = useCallback(() => {
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    const stationsWithData: Station[] = MOCK_STATIONS.map((s) => {
      const averages = getStationAverages(allReviews, s.placeId);
      return { ...s, ...averages };
    });
    setStations(stationsWithData);
    setUsingMockData(true);
    setLoading(false);
  }, []);

  // Always use mock stations so we have review data to display.
  // Real Places API returns placeIds that don't match our mock reviews.
  useEffect(() => {
    loadMockStations();
  }, [loadMockStations]);

  const refreshStations = useCallback(() => {
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    setStations((prev) =>
      prev.map((s) => ({ ...s, ...getStationAverages(allReviews, s.placeId) }))
    );
  }, []);

  return { stations, loading, usingMockData, refreshStations };
}
