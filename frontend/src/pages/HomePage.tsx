import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Search,
  Users,
  Upload,
  ArrowRight,
  FileText,
  CheckCircle,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { useAuthStore } from "@/store/authStore";

const FEATURES = [
  {
    icon: Search,
    title: "Recherche intelligente",
    desc: "Trouvez n'importe quelle épreuve en quelques secondes grâce à des filtres précis.",
  },
  {
    icon: FileText,
    title: "Bibliothèque complète",
    desc: "Épreuves, corrigés, cours, TD et TP organisés par filière, niveau et semestre.",
  },
  {
    icon: Users,
    title: "Communauté étudiante",
    desc: "Partagez et enrichissez la bibliothèque en contribuant vos documents.",
  },
  {
    icon: CheckCircle,
    title: "Contenu validé",
    desc: "Chaque document est vérifié par un administrateur avant publication.",
  },
];

const STATS = [
  { label: "Épreuves disponibles", value: "1 200+" },
  { label: "Unités d'enseignement", value: "80+" },
  { label: "Étudiants inscrits", value: "2 500+" },
  { label: "Téléchargements", value: "15 000+" },
];

export function HomePage() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="text-center space-y-6 py-16">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
          <Star className="h-4 w-4" />
          La bibliothèque pédagogique de votre université
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
          Révisez mieux avec les{" "}
          <span className="text-primary-600 dark:text-primary-400">
            vraies épreuves
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          Accédez à toutes les anciennes épreuves, corrigés, supports de cours
          et travaux dirigés. Partagez vos documents pour aider les prochaines
          générations.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button size="lg" onClick={() => navigate("/library")}>
            <Search className="h-5 w-5" />
            Parcourir la bibliothèque
          </Button>
          {!isAuthenticated && (
            <Link to="/register">
              <Button variant="secondary" size="lg">
                Créer un compte gratuit
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.map((s) => (
          <Card key={s.label} className="text-center py-6">
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {s.value}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {s.label}
            </p>
          </Card>
        ))}
      </section>

      {/* Fonctionnalités */}
      <section className="space-y-8">
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Tout ce qu'il vous faut pour réviser
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6 space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/30">
                <f.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {f.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Contributeur */}
      <section className="rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 p-8 text-white text-center space-y-4">
        <Upload className="mx-auto h-10 w-10 opacity-80" />
        <h2 className="text-2xl font-bold">
          Vous avez des documents à partager ?
        </h2>
        <p className="text-primary-200 max-w-md mx-auto">
          Contribuez à la bibliothèque en soumettant vos épreuves et corrigés.
          Chaque contribution est vérifiée avant publication.
        </p>
        <Link to={isAuthenticated ? "/contribute" : "/register"}>
          <Button
            variant="secondary"
            size="lg"
            className="bg-white text-primary-700 hover:bg-primary-50"
          >
            Commencer à contribuer
          </Button>
        </Link>
      </section>
    </div>
  );
}
