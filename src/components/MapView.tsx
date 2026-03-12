"use client";

import { useEffect, useRef, useState } from "react";
import { Station, Filters } from "@/types";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import { usePlaces } from "@/hooks/usePlaces";
import StationCard from "@/components/StationCard";
import FiltersBar from "@/components/FiltersBar";
import Link from "next/link";
import { List, MapIcon, AlertTriangle, Car, Clock, X, MapPinOff, Fuel, SearchX } from "lucide-react";

type ViewMode = "map" | "list";

export default function MapView() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const { map, isLoaded, error: mapError, userLocation } = useGoogleMaps(mapContainerRef);
  const { stations, loading, usingMockData } = usePlaces(map, isLoaded);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const userMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [mobileView, setMobileView] = useState<ViewMode>("map");
  const [filters, setFilters] = useState<Filters>({
    minRating: 0,
    hasConvenience: null,
    fuelType: "all",
    maxDistance: 10,
    searchQuery: "",
  });

  const filteredStations = stations.filter((s) => {
    if (filters.minRating > 0 && s.avgOverallRating < filters.minRating)
      return false;
    if (filters.hasConvenience === true && !s.hasConvenienceStore) return false;
    if (filters.hasConvenience === false && s.hasConvenienceStore) return false;
    if (
      filters.searchQuery &&
      !s.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
      !s.address.toLowerCase().includes(filters.searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // User location marker
  useEffect(() => {
    if (!isLoaded || !map || !userLocation) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.position = userLocation;
      return;
    }
    const dot = document.createElement("div");
    dot.style.width = "18px";
    dot.style.height = "18px";
    dot.style.borderRadius = "50%";
    dot.style.backgroundColor = "#4285F4";
    dot.style.border = "3px solid white";
    dot.style.boxShadow = "0 0 8px rgba(66,133,244,0.6)";
    userMarkerRef.current = new google.maps.marker.AdvancedMarkerElement({
      map,
      position: userLocation,
      title: "Você está aqui",
      content: dot,
    });
  }, [isLoaded, map, userLocation]);

  // Draw route to selected station
  useEffect(() => {
    if (!isLoaded || !map) return;
    // Clean previous route
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
    }
    setRouteInfo(null);

    if (!selectedStation || !userLocation) return;

    const directionsService = new google.maps.DirectionsService();
    const renderer = new google.maps.DirectionsRenderer({
      map,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: "#4285F4",
        strokeWeight: 5,
        strokeOpacity: 0.8,
      },
    });
    directionsRendererRef.current = renderer;

    directionsService.route(
      {
        origin: userLocation,
        destination: { lat: selectedStation.lat, lng: selectedStation.lng },
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          renderer.setDirections(result);
          const leg = result.routes[0]?.legs[0];
          if (leg) {
            setRouteInfo({
              distance: leg.distance?.text || "",
              duration: leg.duration?.text || "",
            });
          }
        }
      }
    );
  }, [isLoaded, map, selectedStation, userLocation]);

  // Create markers
  useEffect(() => {
    if (!isLoaded || !map) return;
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];

    filteredStations.forEach((station) => {
      const pin = document.createElement("div");
      pin.style.width = "36px";
      pin.style.height = "36px";
      pin.style.borderRadius = "50%";
      pin.style.backgroundColor = "#111827";
      pin.style.border = "3px solid #10b981";
      pin.style.display = "flex";
      pin.style.alignItems = "center";
      pin.style.justifyContent = "center";
      pin.style.cursor = "pointer";
      pin.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
      pin.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="15" y1="22" y2="22"/><line x1="4" x2="14" y1="9" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/></svg>';

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat: station.lat, lng: station.lng },
        title: station.name,
        content: pin,
      });

      marker.addListener("click", () => {
        setSelectedStation(station);
        map.panTo({ lat: station.lat, lng: station.lng });
      });

      markersRef.current.push(marker);
    });
  }, [filteredStations, isLoaded, map]);

  function handleStationClick(station: Station) {
    setSelectedStation(station);
    if (map) {
      map.panTo({ lat: station.lat, lng: station.lng });
      map.setZoom(16);
    }
    setMobileView("map");
  }

  function clearRoute() {
    setSelectedStation(null);
    setRouteInfo(null);
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
    }
  }

  const listTabClass =
    "flex-1 py-2.5 text-sm font-medium text-center transition-colors flex items-center justify-center gap-1.5 " +
    (mobileView === "list"
      ? "text-emerald-600 border-b-2 border-emerald-500"
      : "text-gray-400");

  const mapTabClass =
    "flex-1 py-2.5 text-sm font-medium text-center transition-colors flex items-center justify-center gap-1.5 " +
    (mobileView === "map"
      ? "text-emerald-600 border-b-2 border-emerald-500"
      : "text-gray-400");

  const mapPanelClass =
    "absolute inset-0 md:relative md:flex-1 transition-opacity " +
    (mobileView === "map"
      ? "opacity-100 z-10"
      : "opacity-0 z-0 pointer-events-none md:opacity-100 md:z-auto md:pointer-events-auto");

  const listPanelClass =
    "absolute inset-0 md:relative md:w-[380px] md:border-l border-gray-200 bg-gray-50 overflow-y-auto " +
    (mobileView === "list"
      ? "z-10"
      : "z-0 pointer-events-none md:z-auto md:pointer-events-auto");

  return (
    <div className="flex flex-col h-[calc(100dvh-56px)]">
      <FiltersBar filters={filters} onChange={setFilters} />

      {mapError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-700 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {mapError}
          {usingMockData && " — Dados demo ativos."}
        </div>
      )}

      {/* Mobile view toggle tabs */}
      <div className="flex md:hidden border-b border-gray-200 bg-white">
        <button onClick={() => setMobileView("list")} className={listTabClass}>
          <List className="w-4 h-4" /> Lista ({filteredStations.length})
        </button>
        <button onClick={() => setMobileView("map")} className={mapTabClass}>
          <MapIcon className="w-4 h-4" /> Mapa
        </button>
      </div>

      {/* Content area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Map container — always mounted to avoid removeChild errors */}
        <div className={mapPanelClass}>
          {/* Map div: NO React children — Google Maps takes over this DOM node */}
          <div ref={mapContainerRef} className="w-full h-full bg-gray-100" />

          {/* Loading/error overlays rendered as siblings, not inside the map div */}
          {!isLoaded && !mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Carregando mapa...</p>
              </div>
            </div>
          )}
          {mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 p-6 z-10">
              <div className="text-center max-w-sm">
                <MapPinOff className="w-12 h-12 text-emerald-400 mx-auto mb-3 stroke-1" />
                <h2 className="text-lg font-bold text-white mb-2">
                  Mapa indisponível
                </h2>
                <p className="text-gray-400 text-sm">
                  Configure sua API Key no arquivo{" "}
                  <code className="bg-gray-700 text-emerald-300 px-1.5 py-0.5 rounded text-xs">
                    .env.local
                  </code>
                </p>
              </div>
            </div>
          )}

          {/* Route info + selected station overlay */}
          {selectedStation && (
            <div className="absolute bottom-4 left-3 right-3 z-20">
              {routeInfo && (
                <div className="bg-gray-900 text-white rounded-2xl px-4 py-3 mb-2 flex items-center justify-between shadow-xl">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1.5"><Car className="w-4 h-4 text-emerald-400" /> {routeInfo.distance}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-400" /> {routeInfo.duration}</span>
                  </div>
                  <button
                    onClick={clearRoute}
                    className="text-white/60 hover:text-white ml-2 p-1 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <Link
                href={
                  "/posto/" + encodeURIComponent(selectedStation.placeId)
                }
              >
                <StationCard
                  station={selectedStation}
                  onClick={() => {}}
                  compact
                />
              </Link>
            </div>
          )}
        </div>

        {/* Station list */}
        <div className={listPanelClass}>
          <div className="p-3 pb-20 md:pb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                {filteredStations.length} posto
                {filteredStations.length !== 1 ? "s" : ""}
              </h2>
              {usingMockData && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                  Demo
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse"
                  >
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredStations.map((station) => (
                  <Link
                    key={station.placeId}
                    href={
                      "/posto/" + encodeURIComponent(station.placeId)
                    }
                  >
                    <div className="mb-2">
                      <StationCard
                        station={station}
                        onClick={handleStationClick}
                        selected={
                          selectedStation?.placeId === station.placeId
                        }
                      />
                    </div>
                  </Link>
                ))}
                {filteredStations.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <SearchX className="w-10 h-10 mx-auto mb-2 stroke-1" />
                    <p className="text-sm">Nenhum posto com esses filtros.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
