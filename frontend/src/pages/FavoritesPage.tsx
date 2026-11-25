import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, Trash2 } from "lucide-react";
import { interactionsApi } from "@/api/interactions";
import { resourcesApi } from "@/api/resources";
import { ResourceCard } from "@/components/ResourceCard";
import { PageLoader } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";

export function FavoritesPage() {
  const queryClient = useQueryClient();

  const { data: favorites, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => interactionsApi.getFavorites(),
  });

  const removeMutation = useMutation({
    mutationFn: (resourceId: number) => interactionsApi.removeFavorite(resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Retiré des favoris.");
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Heart className="h-7 w-7 text-red-500" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes favoris</h1>
          <p className="text-sm text-gray-500">
            {favorites?.length ?? 0} document{(favorites?.length ?? 0) !== 1 ? "s" : ""} sauvegardé{(favorites?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {!favorites?.length ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          <Heart className="mx-auto h-12 w-12 opacity-30 mb-4" />
          <p className="font-medium">Aucun favori pour l'instant</p>
          <p className="text-sm mt-1">
            Ajoutez des ressources à vos favoris depuis la bibliothèque.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((fav) => (
            <div key={fav.id} className="relative group">
              {/* Bouton retrait */}
              <button
                onClick={() => removeMutation.mutate(fav.resource_id)}
                className="absolute top-2 right-2 z-10 rounded-lg bg-white/90 dark:bg-gray-800/90 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <FavoriteResourceCard resourceId={fav.resource_id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FavoriteResourceCard({ resourceId }: { resourceId: number }) {
  const { data: resource } = useQuery({
    queryKey: ["resource", resourceId],
    queryFn: () => resourcesApi.getById(resourceId),
  });

  if (!resource) return null;

  return (
    <ResourceCard
      resource={{
        id: resource.id,
        title: resource.title,
        slug: resource.slug,
        resource_type: resource.resource_type,
        session: resource.session,
        composition_year: resource.composition_year,
        status: resource.status,
        view_count: resource.view_count,
        download_count: resource.download_count,
        created_at: resource.created_at,
        course_id: resource.course_id,
        academic_year_id: resource.academic_year_id,
      }}
    />
  );
}
