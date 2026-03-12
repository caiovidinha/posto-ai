"use client";

import { useState } from "react";
import { Review } from "@/types";
import { MOCK_USER } from "@/data/mock-data";
import { generateId } from "@/lib/utils";
import { addReview } from "@/lib/storage";
import StarRating from "./StarRating";

interface ReviewFormProps {
  stationPlaceId: string;
  onReviewAdded: (review: Review) => void;
  onCancel?: () => void;
}

export default function ReviewForm({
  stationPlaceId,
  onReviewAdded,
  onCancel,
}: ReviewFormProps) {
  const [fuelRating, setFuelRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [hasConvenience, setHasConvenience] = useState(false);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = fuelRating > 0 && serviceRating > 0 && comment.trim().length > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);

    const review: Review = {
      id: generateId(),
      stationPlaceId,
      userName: MOCK_USER.name,
      userAvatar: MOCK_USER.avatar,
      fuelRating,
      serviceRating,
      hasConvenienceStore: hasConvenience,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    addReview(review);
    onReviewAdded(review);

    // Reset
    setFuelRating(0);
    setServiceRating(0);
    setHasConvenience(false);
    setComment("");
    setSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4"
    >
      <h3 className="font-semibold text-gray-900">Avaliar este posto</h3>

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">
            Combustível
          </label>
          <StarRating
            rating={fuelRating}
            size="lg"
            interactive
            onChange={setFuelRating}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">
            Atendimento
          </label>
          <StarRating
            rating={serviceRating}
            size="lg"
            interactive
            onChange={setServiceRating}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="convenience"
            checked={hasConvenience}
            onChange={(e) => setHasConvenience(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
          />
          <label
            htmlFor="convenience"
            className="text-sm text-gray-700 cursor-pointer"
          >
            Tem loja de conveniência
          </label>
        </div>

        <div>
          <label
            htmlFor="comment"
            className="text-sm font-medium text-gray-700 block mb-1"
          >
            Comentário
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Conte sua experiência neste posto..."
            rows={3}
            maxLength={500}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
          <p className="text-xs text-gray-400 text-right mt-1">
            {comment.length}/500
          </p>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "Enviando..." : "Enviar Avaliação"}
        </button>
      </div>
    </form>
  );
}
