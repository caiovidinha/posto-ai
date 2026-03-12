"use client";

import { Station } from "@/types";
import StarRating from "./StarRating";
import { Fuel, HandHelping, Store, MapPin } from "lucide-react";

interface StationCardProps {
  station: Station;
  onClick: (station: Station) => void;
  selected?: boolean;
  compact?: boolean;
}

export default function StationCard({
  station,
  onClick,
  selected = false,
  compact = false,
}: StationCardProps) {
  return (
    <div
      onClick={() => onClick(station)}
      className={`rounded-2xl border cursor-pointer transition-all hover:shadow-lg ${
        selected
          ? "border-emerald-500 bg-emerald-50 shadow-lg ring-1 ring-emerald-500/30"
          : "border-gray-100 bg-white hover:border-gray-200"
      } ${compact ? "p-3" : "p-4"}`}
    >
      <div className="flex items-start gap-3">
        <div className={`shrink-0 rounded-xl flex items-center justify-center ${compact ? "w-10 h-10" : "w-12 h-12"} ${
          selected ? "bg-emerald-500" : "bg-gray-900"
        }`}>
          <Fuel className={`text-white ${compact ? "w-5 h-5" : "w-6 h-6"}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-semibold text-gray-900 truncate ${compact ? "text-sm" : "text-base"}`}>
              {station.name}
            </h3>
            {station.hasConvenienceStore && (
              <span className="shrink-0 bg-emerald-50 text-emerald-600 text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1" title="Loja de conveniência">
                <Store className="w-3 h-3" />
                <span className="hidden sm:inline">Conv.</span>
              </span>
            )}
          </div>
          <p className={`text-gray-400 truncate ${compact ? "text-xs" : "text-sm"} mt-0.5 flex items-center gap-1`}>
            <MapPin className="w-3 h-3 shrink-0" />
            {station.address}
          </p>
        </div>
      </div>

      <div className={`${compact ? "mt-2" : "mt-3"} ${compact ? "" : "ml-15"}`}>
        <div className="flex items-center justify-between">
          <StarRating rating={station.avgOverallRating} size="sm" />
          <span className="text-xs text-gray-400">
            {station.reviewCount} {station.reviewCount === 1 ? "avaliação" : "avaliações"}
          </span>
        </div>
        {!compact && (
          <div className="flex gap-4 text-xs text-gray-500 mt-2">
            <span className="flex items-center gap-1">
              <Fuel className="w-3.5 h-3.5 text-amber-500" />
              Combustível:{" "}
              <strong className="text-gray-700">
                {station.avgFuelRating > 0 ? station.avgFuelRating.toFixed(1) : "—"}
              </strong>
            </span>
            <span className="flex items-center gap-1">
              <HandHelping className="w-3.5 h-3.5 text-blue-500" />
              Atendimento:{" "}
              <strong className="text-gray-700">
                {station.avgServiceRating > 0 ? station.avgServiceRating.toFixed(1) : "—"}
              </strong>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
