import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import toast from "react-hot-toast";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: "", full_name: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.full_name.trim()) e.full_name = "Votre nom est requis.";
    if (!form.email) e.email = "L'email est requis.";
    if (form.password.length < 8) e.password = "Le mot de passe doit contenir au moins 8 caractères.";
    if (form.password !== form.confirm) e.confirm = "Les mots de passe ne correspondent pas.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    try {
      await register(form.email, form.full_name, form.password);
      toast.success("Compte créé ! Bienvenue 🎉");
      navigate("/dashboard");
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ??
        (err?.code === "ERR_NETWORK" || !err?.response
          ? "Impossible de joindre le serveur backend (http://localhost:8000). Vérifiez que le backend est bien lancé."
          : "Une erreur est survenue lors de l'inscription.");
      toast.error(msg);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white mb-4">
            <BookOpen className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Créer un compte</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Rejoignez la communauté étudiante
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          <Input
            label="Nom complet"
            type="text"
            autoComplete="name"
            value={form.full_name}
            onChange={set("full_name")}
            error={errors.full_name}
            placeholder="Marie Dupont"
          />
          <Input
            label="Email universitaire"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
            placeholder="prenom.nom@univ.edu"
          />
          <Input
            label="Mot de passe"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set("password")}
            error={errors.password}
            hint="Au moins 8 caractères."
          />
          <Input
            label="Confirmer le mot de passe"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={set("confirm")}
            error={errors.confirm}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Créer mon compte
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500">
          Déjà un compte ?{" "}
          <Link to="/login" className="font-medium text-primary-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
