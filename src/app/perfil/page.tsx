"use client";

import { useEffect, useState } from "react";
import { Review } from "@/types";
import { MOCK_USER, MOCK_REVIEWS, MOCK_STATIONS } from "@/data/mock-data";
import { loadReviews } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import StarRating from "@/components/StarRating";
import Link from "next/link";
import { MessageSquare } from "lucide-react";

export default function PerfilPage() {
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const user = MOCK_USER;

  useEffect(() => {
    const allReviews = [...MOCK_REVIEWS, ...loadReviews()];
    const mine = allReviews.filter((r) => r.userName === user.name);
    setUserReviews(mine);
  }, []);

  function getStationName(placeId: string): string {
    const mock = MOCK_STATIONS.find((s) => s.placeId === placeId);
    return mock?.name || "Posto de Gasolina";
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 pb-12">
      {/* Profile header */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
        <img
          src={user.avatar}
          alt={user.name}
          className="w-20 h-20 rounded-full mx-auto bg-gray-200"
        />
        <h1 className="text-xl font-bold text-gray-900 mt-3">{user.name}</h1>
        <p className="text-gray-500 text-sm">{user.email}</p>
        <div className="flex justify-center gap-6 mt-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {userReviews.length}
            </p>
            <p className="text-xs text-gray-400">Avaliações</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">
              {userReviews.length > 0
                ? (
                    userReviews.reduce((a, r) => a + r.fuelRating, 0) /
                    userReviews.length
                  ).toFixed(1)
                : "—"}
            </p>
            <p className="text-xs text-gray-400">Média Combustível</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {userReviews.length > 0
                ? (
                    userReviews.reduce((a, r) => a + r.serviceRating, 0) /
                    userReviews.length
                  ).toFixed(1)
                : "—"}
            </p>
            <p className="text-xs text-gray-400">Média Atendimento</p>
          </div>
        </div>
      </div>

      {/* User Reviews */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Minhas Avaliações
        </h2>

        {userReviews.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 stroke-1" />
            <p>Você ainda não fez nenhuma avaliação.</p>
            <Link
              href="/"
              className="text-emerald-600 hover:text-emerald-700 mt-2 inline-block text-sm font-medium"
            >
              Encontre um posto para avaliar →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {userReviews.map((review) => (
              <Link
                key={review.id}
                href={`/posto/${encodeURIComponent(review.stationPlaceId)}`}
              >
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-lg hover:border-gray-200 transition-all cursor-pointer mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 text-sm">
                      {getStationName(review.stationPlaceId)}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 mb-2">
                    <StarRating
                      rating={review.fuelRating}
                      size="sm"
                      label="Combustível"
                    />
                    <StarRating
                      rating={review.serviceRating}
                      size="sm"
                      label="Atendimento"
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{review.comment}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
