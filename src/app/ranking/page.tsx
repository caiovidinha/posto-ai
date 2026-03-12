"use client";

import { useEffect, useState } from "react";
import { Station, Filters } from "@/types";
import { MOCK_STATIONS, MOCK_REVIEWS } from "@/data/mock-data";
import { getStationAverages } from "@/lib/utils";
import { loadReviews } from "@/lib/storage";
import StarRating from "@/components/StarRating";
import Link from "next/link";
import { Trophy, Store, SearchX } from "lucide-react";

type SortBy = "rating" | "fuel" | "service" | "reviews";

export default function RankingPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("rating");
  const [minRating, setMinRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    const stationsWithData: Station[] = MOCK_STATIONS.map((s) => {
      const averages = getStationAverages(allReviews, s.placeId);
      return { ...s, ...averages };
    });
    setStations(stationsWithData);
    setLoading(false);
  }, []);

  const sortedStations = [...stations]
    .filter((s) => minRating === 0 || s.avgOverallRating >= minRating)
    .sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.avgOverallRating - a.avgOverallRating;
        case "fuel":
          return b.avgFuelRating - a.avgFuelRating;
        case "service":
          return b.avgServiceRating - a.avgServiceRating;
        case "reviews":
          return b.reviewCount - a.reviewCount;
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            Ranking de Postos
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Os melhores postos de Niterói segundo os usuários
          </p>
        </div>

        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="bg-gray-50 border-0 rounded-full px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="rating">Ordenar por: Nota geral</option>
            <option value="fuel">Ordenar por: Combustível</option>
            <option value="service">Ordenar por: Atendimento</option>
            <option value="reviews">Ordenar por: Mais avaliações</option>
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="bg-gray-50 border-0 rounded-full px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value={0}>Todas as notas</option>
            <option value={3}>3+ estrelas</option>
            <option value={4}>4+ estrelas</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {sortedStations.map((station, index) => (
          <Link
            key={station.placeId}
            href={`/posto/${encodeURIComponent(station.placeId)}`}
          >
            <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-lg hover:border-gray-200 transition-all cursor-pointer flex items-center gap-4 mb-3">
              {/* Position */}
              <div
                className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0
                    ? "bg-yellow-100 text-yellow-700"
                    : index === 1
                    ? "bg-gray-100 text-gray-600"
                    : index === 2
                    ? "bg-orange-100 text-orange-700"
                    : "bg-gray-50 text-gray-500"
                }`}
              >
                {index + 1}º
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {station.name}
                  </h3>
                  {station.hasConvenienceStore && (
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                      <Store className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {station.address}
                </p>
              </div>

              {/* Ratings */}
              <div className="hidden sm:flex items-center gap-6 shrink-0">
                <div className="text-center">
                  <p className="text-xs text-gray-400">Combustível</p>
                  <StarRating rating={station.avgFuelRating} size="sm" />
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400">Atendimento</p>
                  <StarRating rating={station.avgServiceRating} size="sm" />
                </div>
              </div>

              {/* Overall */}
              <div className="shrink-0 text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {station.avgOverallRating > 0
                    ? station.avgOverallRating.toFixed(1)
                    : "—"}
                </p>
                <p className="text-xs text-gray-400">
                  {station.reviewCount} aval.
                </p>
              </div>
            </div>
          </Link>
        ))}

        {sortedStations.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <SearchX className="w-10 h-10 mx-auto mb-2 stroke-1" />
            <p>Nenhum posto encontrado com esses filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
