"use client";
import { useState } from "react";
import { Filters } from "@/types";
import { Search, SlidersHorizontal, Star, Store, Fuel, X } from "lucide-react";

interface FiltersBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function FiltersBar({ filters, onChange }: FiltersBarProps) {
  const [expanded, setExpanded] = useState(false);
  const hasActiveFilters =
    filters.minRating > 0 ||
    filters.hasConvenience !== null ||
    filters.fuelType !== "all";

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="px-3 py-2 flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar posto..."
            value={filters.searchQuery}
            onChange={(e) =>
              onChange({ ...filters, searchQuery: e.target.value })
            }
            className="w-full bg-gray-50 border-0 rounded-full pl-9 pr-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-colors"
          />
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors relative ${
            hasActiveFilters
              ? "bg-emerald-500 text-white"
              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {hasActiveFilters && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="px-3 pb-3 flex flex-wrap gap-2">
          <select
            value={filters.minRating}
            onChange={(e) =>
              onChange({ ...filters, minRating: Number(e.target.value) })
            }
            className="bg-gray-50 border-0 rounded-full px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value={0}>Qualquer nota</option>
            <option value={2}>2+ estrelas</option>
            <option value={3}>3+ estrelas</option>
            <option value={4}>4+ estrelas</option>
          </select>

          <select
            value={
              filters.hasConvenience === null
                ? "any"
                : filters.hasConvenience
                  ? "yes"
                  : "no"
            }
            onChange={(e) => {
              const val = e.target.value;
              onChange({
                ...filters,
                hasConvenience: val === "any" ? null : val === "yes",
              });
            }}
            className="bg-gray-50 border-0 rounded-full px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="any">Conveniência: Todas</option>
            <option value="yes">Com conveniência</option>
            <option value="no">Sem conveniência</option>
          </select>

          <select
            value={filters.fuelType}
            onChange={(e) =>
              onChange({ ...filters, fuelType: e.target.value })
            }
            className="bg-gray-50 border-0 rounded-full px-4 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Todos combustíveis</option>
            <option value="gasolina">Gasolina</option>
            <option value="etanol">Etanol</option>
            <option value="diesel">Diesel</option>
            <option value="gnv">GNV</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={() =>
                onChange({
                  minRating: 0,
                  hasConvenience: null,
                  fuelType: "all",
                  maxDistance: 10,
                  searchQuery: filters.searchQuery,
                })
              }
              className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 px-3 py-2 rounded-full hover:bg-red-50 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Limpar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
