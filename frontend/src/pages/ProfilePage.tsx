import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { User, Mail, Edit2, Save, X, Shield, Download, FileText } from "lucide-react";
import { authApi } from "@/api/auth";
import { interactionsApi } from "@/api/interactions";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/utils/format";
import toast from "react-hot-toast";

const ROLE_LABELS: Record<string, string> = {
  visitor: "Visiteur",
  student: "Étudiant",
  contributor: "Contributeur",
  admin: "Administrateur",
};

const ROLE_COLORS: Record<string, string> = {
  visitor: "bg-gray-100 text-gray-700",
  student: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  contributor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  admin: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

export function ProfilePage() {
  const { user, fetchMe } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    bio: user?.bio ?? "",
  });

  const mutation = useMutation({
    mutationFn: () => authApi.updateMe(form),
    onSuccess: async () => {
      await fetchMe();
      setEditing(false);
      toast.success("Profil mis à jour !");
    },
    onError: () => toast.error("Erreur lors de la mise à jour."),
  });

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mon profil</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Informations personnelles
            </h2>
            {!editing && (
              <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                <Edit2 className="h-4 w-4" /> Modifier
              </Button>
            )}
          </div>
        </CardHeader>
        <CardBody className="space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-2xl font-bold">
              {user.full_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white text-lg">
                {user.full_name}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={ROLE_COLORS[user.role]}>
                  <Shield className="h-3 w-3 mr-1" />
                  {ROLE_LABELS[user.role]}
                </Badge>
                {user.is_verified && (
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                    Vérifié
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4">
              <Input
                label="Nom complet"
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Biographie
                </label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  placeholder="Quelques mots sur vous…"
                />
              </div>
              <div className="flex gap-3">
                <Button onClick={() => mutation.mutate()} isLoading={mutation.isPending}>
                  <Save className="h-4 w-4" /> Enregistrer
                </Button>
                <Button variant="ghost" onClick={() => setEditing(false)}>
                  <X className="h-4 w-4" /> Annuler
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                <Mail className="h-4 w-4" />
                <span>{user.email}</span>
              </div>
              {user.bio && (
                <p className="text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  {user.bio}
                </p>
              )}
              <p className="text-xs text-gray-500">
                Membre depuis le {formatDate(user.created_at)}
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Historique des téléchargements */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Historique des téléchargements
            </h2>
          </div>
        </CardHeader>
        <CardBody>
          <DownloadsHistory />
        </CardBody>
      </Card>
    </div>
  );
}

function DownloadsHistory() {
  const { data: downloads, isLoading } = useQuery({
    queryKey: ["my-downloads"],
    queryFn: () => interactionsApi.getDownloads(),
  });

  if (isLoading) return <p className="text-sm text-gray-500">Chargement de l'historique...</p>;
  if (!downloads || downloads.length === 0) {
    return <p className="text-sm text-gray-500">Aucun téléchargement enregistré pour le moment.</p>;
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
      {downloads.map((d) => (
        <div key={d.id} className="py-2.5 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 text-primary-500 flex-shrink-0" />
            <Link
              to={`/resources/${d.resource_id}`}
              className="font-medium hover:underline text-gray-900 dark:text-gray-100 truncate"
            >
              {d.resource_title || `Document #${d.resource_id}`}
            </Link>
          </div>
          <span className="text-xs text-gray-400 flex-shrink-0 ml-4">{formatDate(d.downloaded_at)}</span>
        </div>
      ))}
    </div>
  );
}
