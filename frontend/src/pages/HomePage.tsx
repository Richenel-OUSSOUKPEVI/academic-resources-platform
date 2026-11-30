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
import heroBg from "@/assets/hero-bg.jpg";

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
    <div className="relative space-y-20 py-4">
      {/* Arrière-plan couvrant l'entièreté de la page d'accueil avec opacité 0.8 */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: `url(${heroBg})`,
          opacity: 0.8,
        }}
      />

      {/* Hero */}
      <section className="text-center space-y-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-4 py-1.5 text-sm font-semibold text-primary-700 dark:text-primary-300 shadow-md border border-white/60 dark:border-gray-700">
          <Star className="h-4 w-4 text-amber-500" />
          La bibliothèque pédagogique de votre université
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight drop-shadow-[0_2px_12px_rgba(255,255,255,0.9)] dark:drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          Révisez mieux avec les{" "}
          <span className="text-primary-600 dark:text-primary-400">
            vraies épreuves
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-lg sm:text-xl text-gray-900 dark:text-gray-100 font-medium leading-relaxed bg-white/80 dark:bg-gray-900/80 backdrop-blur-md p-5 rounded-2xl shadow-lg border border-white/50 dark:border-gray-700">
          Accédez à toutes les anciennes épreuves, corrigés, supports de cours
          et travaux dirigés. Partagez vos documents pour aider les prochaines
          générations.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button size="lg" onClick={() => navigate("/library")} className="shadow-xl">
            <Search className="h-5 w-5" />
            Parcourir la bibliothèque
          </Button>
          {!isAuthenticated && (
            <Link to="/register">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white/95 hover:bg-white text-gray-900 border border-gray-200 shadow-xl dark:bg-gray-800/95 dark:text-white dark:border-gray-700"
              >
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
          <Card key={s.label} className="text-center py-6 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-white/50 dark:border-gray-700 shadow-xl">
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {s.value}
            </p>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-1">
              {s.label}
            </p>
          </Card>
        ))}
      </section>

      {/* Fonctionnalités */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="inline-block text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-6 py-2.5 rounded-2xl shadow-lg border border-white/50 dark:border-gray-700">
            Tout ce qu'il vous faut pour réviser
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6 space-y-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-white/50 dark:border-gray-700 shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/40">
                <f.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                {f.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Contributeur */}
      <section className="rounded-3xl bg-gradient-to-r from-primary-600/95 to-primary-800/95 backdrop-blur-md p-8 sm:p-10 text-white text-center space-y-4 shadow-2xl border border-white/20">
        <Upload className="mx-auto h-10 w-10 opacity-90" />
        <h2 className="text-2xl sm:text-3xl font-bold">
          Vous avez des documents à partager ?
        </h2>
        <p className="text-primary-100 max-w-md mx-auto text-base">
          Contribuez à la bibliothèque en soumettant vos épreuves et corrigés.
          Chaque contribution est vérifiée avant publication.
        </p>
        <Link to={isAuthenticated ? "/contribute" : "/register"}>
          <Button
            variant="secondary"
            size="lg"
            className="bg-white text-primary-700 hover:bg-primary-50 shadow-xl font-semibold"
          >
            Commencer à contribuer
          </Button>
        </Link>
      </section>
    </div>
  );
}
