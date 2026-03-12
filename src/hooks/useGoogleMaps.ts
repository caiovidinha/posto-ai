"use client";

import { useEffect, useRef, useState, MutableRefObject } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

const NITEROI_CENTER = { lat: -22.8833, lng: -43.1036 };

let optionsSet = false;
let apiLoaded = false;
let apiLoadPromise: Promise<void> | null = null;

function ensureApiLoaded(apiKey: string): Promise<void> {
  if (apiLoaded) return Promise.resolve();
  if (apiLoadPromise) return apiLoadPromise;

  if (!optionsSet) {
    setOptions({ key: apiKey, v: "weekly", libraries: ["places", "marker", "routes"] });
    optionsSet = true;
  }

  apiLoadPromise = importLibrary("maps")
    .then(() => importLibrary("places"))
    .then(() => importLibrary("marker"))
    .then(() => importLibrary("routes"))
    .then(() => { apiLoaded = true; });

  return apiLoadPromise;
}

export function useGoogleMaps(containerRef: MutableRefObject<HTMLDivElement | null>) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === "SUA_API_KEY_AQUI") {
      setError("Configure sua API Key do Google Maps no arquivo .env.local");
      return;
    }

    initRef.current = true;

    ensureApiLoaded(apiKey)
      .then(() => {
        const container = containerRef.current;
        if (!container || mapRef.current) return;

        const map = new google.maps.Map(container, {
          center: NITEROI_CENTER,
          zoom: 14,
          mapId: "posto-ai-map",
          disableDefaultUI: false,
          zoomControl: true,
          streetViewControl: false,
          fullscreenControl: false,
          mapTypeControl: false,
          gestureHandling: "greedy",
        });

        mapRef.current = map;
        setIsLoaded(true);

        // Try to get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              setUserLocation(loc);
              map.panTo(loc);
            },
            () => { /* permission denied or error — keep default center */ },
            { enableHighAccuracy: true, timeout: 8000 }
          );
        }
      })
      .catch((err) => {
        setError("Erro ao carregar o Google Maps: " + (err as Error).message);
        initRef.current = false;
      });
  }, [containerRef]);

  return { map: mapRef.current, isLoaded, error, userLocation };
}

export { NITEROI_CENTER };
