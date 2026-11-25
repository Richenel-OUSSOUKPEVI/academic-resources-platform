import { useQuery } from "@tanstack/react-query";
import { BookOpen, Download, Heart, TrendingUp, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { resourcesApi } from "@/api/resources";
import { ResourceCard } from "@/components/ResourceCard";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";

export function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: recent, isLoading } = useQuery({
    queryKey: ["resources-recent"],
    queryFn: () =>
      resourcesApi.search({ page: 1, page_size: 8 }),
  });

  const { data: popular } = useQuery({
    queryKey: ["resources-popular"],
    queryFn: () => resourcesApi.search({ page: 1, page_size: 4 }),
  });

  if (isLoading) return <PageLoader />;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {greeting}, {user?.full_name.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Voici les dernières ressources disponibles sur la plateforme.
        </p>
      </div>

      {/* Cartes stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: "Ressources totales", value: recent?.total ?? 0, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
          { icon: TrendingUp, label: "Tendances", value: popular?.total ?? 0, color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
          { icon: Clock, label: "Nouvelles ce mois", value: "—", color: "text-orange-600 bg-orange-50 dark:bg-orange-900/20" },
          { icon: Heart, label: "Mes favoris", value: "—", color: "text-red-600 bg-red-50 dark:bg-red-900/20" },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color} mb-3`}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Dernières ressources */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Dernières ressources ajoutées
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/library")}>
            Voir tout →
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {recent?.items.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>

      {/* Accès rapides */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Accès rapide
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Mes favoris", icon: Heart, path: "/favorites" },
            { label: "Bibliothèque", icon: BookOpen, path: "/library" },
            { label: "Contribuer", icon: Download, path: "/contribute" },
            { label: "Mon profil", icon: TrendingUp, path: "/profile" },
          ].map((item) => (
            <Card
              key={item.label}
              hover
              onClick={() => navigate(item.path)}
              className="text-center p-4"
            >
              <item.icon className="mx-auto h-6 w-6 text-primary-600 dark:text-primary-400 mb-2" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {item.label}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
