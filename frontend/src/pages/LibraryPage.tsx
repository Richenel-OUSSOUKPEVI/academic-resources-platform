import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, LibraryBig } from "lucide-react";
import { resourcesApi } from "@/api/resources";
import { ResourceCard } from "@/components/ResourceCard";
import { SearchBar } from "@/components/SearchBar";
import { PageLoader } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import type { SearchFilters } from "@/types";

export function LibraryPage() {
  const [filters, setFilters] = useState<SearchFilters>({ page: 1, page_size: 20 });

  const { data, isLoading } = useQuery({
    queryKey: ["resources", filters],
    queryFn: () => resourcesApi.search(filters),
    placeholderData: (prev) => prev,
  });

  const handlePageChange = (p: number) => setFilters((f) => ({ ...f, page: p }));

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <LibraryBig className="h-7 w-7 text-primary-600 dark:text-primary-400" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bibliothèque</h1>
          <p className="text-sm text-gray-500">
            {data ? `${data.total} ressource${data.total !== 1 ? "s" : ""} disponible${data.total !== 1 ? "s" : ""}` : "Chargement…"}
          </p>
        </div>
      </div>

      {/* Barre de recherche */}
      <SearchBar filters={filters} onChange={setFilters} />

      {/* Résultats */}
      {isLoading ? (
        <PageLoader />
      ) : !data?.items.length ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          <LibraryBig className="mx-auto h-12 w-12 opacity-30 mb-4" />
          <p className="font-medium">Aucune ressource trouvée</p>
          <p className="text-sm mt-1">Essayez d'autres critères de recherche.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(filters.page! - 1)}
            disabled={filters.page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-gray-600 dark:text-gray-400 px-3">
            Page {filters.page} sur {data.pages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(filters.page! + 1)}
            disabled={filters.page === data.pages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
