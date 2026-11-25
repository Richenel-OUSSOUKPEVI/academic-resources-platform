import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Select } from "@/components/ui/Select";
import { coursesApi, academicYearsApi } from "@/api/courses";
import type { ResourceType, SearchFilters } from "@/types";
import { RESOURCE_TYPE_LABELS } from "@/utils/format";

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
}

const RESOURCE_TYPE_OPTIONS = [
  { value: "", label: "Tous les types" },
  ...Object.entries(RESOURCE_TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

const YEAR_OPTIONS = Array.from({ length: 15 }, (_, i) => {
  const year = new Date().getFullYear() - i;
  return { value: year, label: String(year) };
});

export function SearchBar({ filters, onChange }: SearchBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  const { data: courses } = useQuery({
    queryKey: ["courses-filter"],
    queryFn: () => coursesApi.list(),
  });

  const { data: years } = useQuery({
    queryKey: ["academic-years-filter"],
    queryFn: () => academicYearsApi.list(),
  });

  const update = (key: keyof SearchFilters, value: string | number | undefined) => {
    onChange({ ...filters, [key]: value || undefined, page: 1 });
  };

  const clearAll = () => onChange({ page: 1 });

  const hasActiveFilters =
    filters.q ||
    filters.resource_type ||
    filters.course_id ||
    filters.academic_year_id ||
    filters.composition_year;

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={filters.q ?? ""}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Rechercher par titre, UE ou code…"
            className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
            showFilters || hasActiveFilters
              ? "border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
              : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filtres</span>
          {hasActiveFilters && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">!</span>
          )}
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Effacer</span>
          </button>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 animate-fade-in">
          <Select
            label="Type"
            value={filters.resource_type ?? ""}
            onChange={(e) => update("resource_type", e.target.value as ResourceType)}
            options={RESOURCE_TYPE_OPTIONS}
          />
          <Select
            label="Unité d'Enseignement (UE)"
            value={filters.course_id ? String(filters.course_id) : ""}
            onChange={(e) => update("course_id", Number(e.target.value) || undefined)}
            options={[
              { value: "", label: "Toutes les UE" },
              ...(courses?.map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` })) ?? []),
            ]}
          />
          <Select
            label="Année académique"
            value={filters.academic_year_id ? String(filters.academic_year_id) : ""}
            onChange={(e) => update("academic_year_id", Number(e.target.value) || undefined)}
            options={[
              { value: "", label: "Toutes les années" },
              ...(years?.map((y) => ({ value: y.id, label: y.label })) ?? []),
            ]}
          />
          <Select
            label="Année de composition"
            value={filters.composition_year ?? ""}
            onChange={(e) => update("composition_year", Number(e.target.value) || undefined)}
            options={[{ value: "", label: "Toutes" }, ...YEAR_OPTIONS]}
            placeholder="Toutes"
          />
        </div>
      )}
    </div>
  );
}
