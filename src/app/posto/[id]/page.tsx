"use client";

import { useEffect, useState, use } from "react";
import { Station, Review } from "@/types";
import { MOCK_STATIONS, MOCK_REVIEWS } from "@/data/mock-data";
import { getStationReviews, getStationAverages } from "@/lib/utils";
import { loadReviews } from "@/lib/storage";
import StarRating from "@/components/StarRating";
import ReviewList from "@/components/ReviewList";
import ReviewForm from "@/components/ReviewForm";
import Link from "next/link";
import { ArrowLeft, Fuel, HandHelping, Store, MapPinOff, PenLine } from "lucide-react";

export default function PostoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const placeId = decodeURIComponent(id);

  const [station, setStation] = useState<Station | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStationData();
  }, [placeId]);

  function loadStationData() {
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    const stationReviews = getStationReviews(allReviews, placeId);
    const averages = getStationAverages(allReviews, placeId);

    // Try mock stations first
    const mockStation = MOCK_STATIONS.find((s) => s.placeId === placeId);
    if (mockStation) {
      setStation({
        ...mockStation,
        photoUrl: undefined,
        ...averages,
      });
      setReviews(stationReviews);
      setLoading(false);
      return;
    }

    // For Google Places stations, use placeId as identifier
    setStation({
      placeId,
      name: "Posto de Gasolina",
      address: "",
      lat: 0,
      lng: 0,
      ...averages,
    });
    setReviews(stationReviews);
    setLoading(false);
  }

  function handleReviewAdded(review: Review) {
    setReviews((prev) => [review, ...prev]);
    setShowForm(false);
    // Recalculate averages
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    const averages = getStationAverages(allReviews, placeId);
    setStation((prev) => (prev ? { ...prev, ...averages } : null));
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!station) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center">
        <MapPinOff className="w-12 h-12 mx-auto mb-3 text-gray-300 stroke-1" />
        <h1 className="text-xl font-bold text-gray-800">
          Posto não encontrado
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 mt-4 text-emerald-600 hover:text-emerald-700 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao mapa
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 pb-12">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4 py-1.5 px-3 rounded-full hover:bg-gray-100 transition-colors -ml-3"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao mapa
      </Link>

      {/* Station header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mt-2 shadow-sm">
        {station.photoUrl && (
          <img
            src={station.photoUrl}
            alt={station.name}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        )}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{station.name}</h1>
            <p className="text-gray-500 mt-1">{station.address}</p>
          </div>
          {station.hasConvenienceStore && (
            <span className="bg-emerald-50 text-emerald-600 text-sm font-medium px-3 py-1 rounded-full whitespace-nowrap flex items-center gap-1.5">
              <Store className="w-4 h-4" />
              Conveniência
            </span>
          )}
        </div>

        {/* Ratings summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-gray-900">
              {station.avgOverallRating > 0
                ? station.avgOverallRating.toFixed(1)
                : "—"}
            </p>
            <p className="text-sm text-gray-500 mt-1">Nota Geral</p>
            <StarRating rating={station.avgOverallRating} size="sm" />
          </div>
          <div className="bg-amber-50/60 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-amber-600">
              {station.avgFuelRating > 0
                ? station.avgFuelRating.toFixed(1)
                : "—"}
            </p>
            <p className="text-sm text-gray-500 mt-1 flex items-center justify-center gap-1"><Fuel className="w-3.5 h-3.5 text-amber-500" /> Combustível</p>
            <StarRating rating={station.avgFuelRating} size="sm" />
          </div>
          <div className="bg-blue-50/60 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">
              {station.avgServiceRating > 0
                ? station.avgServiceRating.toFixed(1)
                : "—"}
            </p>
            <p className="text-sm text-gray-500 mt-1 flex items-center justify-center gap-1"><HandHelping className="w-3.5 h-3.5 text-blue-500" /> Atendimento</p>
            <StarRating rating={station.avgServiceRating} size="sm" />
          </div>
        </div>

        <p className="text-sm text-gray-400 mt-4 text-center">
          {station.reviewCount}{" "}
          {station.reviewCount === 1 ? "avaliação" : "avaliações"}
        </p>
      </div>

      {/* Review Form / Button */}
      <div className="mt-6">
        {showForm ? (
          <ReviewForm
            stationPlaceId={placeId}
            onReviewAdded={handleReviewAdded}
            onCancel={() => setShowForm(false)}
          />
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-emerald-500 text-white py-3 rounded-2xl font-medium hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2"
          >
            <PenLine className="w-4 h-4" />
            Avaliar este posto
          </button>
        )}
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Avaliações ({reviews.length})
        </h2>
        <ReviewList reviews={reviews} />
      </div>
    </div>
  );
}
