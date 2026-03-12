"use client";

import { Review } from "@/types";
import StarRating from "./StarRating";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Store } from "lucide-react";

interface ReviewListProps {
  reviews: Review[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <MessageSquare className="w-10 h-10 mx-auto mb-2 stroke-1" />
        <p className="text-sm">Nenhuma avaliação ainda. Seja o primeiro!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="border border-gray-100 rounded-2xl p-4 bg-white"
        >
          <div className="flex items-center gap-3 mb-3">
            <img
              src={review.userAvatar}
              alt={review.userName}
              className="w-10 h-10 rounded-full bg-gray-200"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900 text-sm">
                {review.userName}
              </p>
              <p className="text-xs text-gray-400">
                {formatDate(review.createdAt)}
              </p>
            </div>
            {review.hasConvenienceStore && (
              <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Store className="w-3 h-3" />
                Conv.
              </span>
            )}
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

          <p className="text-sm text-gray-700 mt-2 leading-relaxed">
            {review.comment}
          </p>
        </div>
      ))}
    </div>
  );
}
