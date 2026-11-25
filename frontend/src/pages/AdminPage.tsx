import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Shield,
  Users,
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
  Plus,
  Trash2,
} from "lucide-react";
import { adminApi } from "@/api/admin";
import { resourcesApi } from "@/api/resources";
import { coursesApi } from "@/api/courses";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge, ResourceTypeBadge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { formatDate } from "@/utils/format";
import toast from "react-hot-toast";

type AdminTab = "stats" | "pending" | "users" | "courses" | "reports";

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("stats");

  const TABS: { key: AdminTab; label: string; icon: React.ElementType }[] = [
    { key: "stats", label: "Statistiques", icon: TrendingUp },
    { key: "pending", label: "Documents à valider", icon: Clock },
    { key: "courses", label: "Filières & UE", icon: BookOpen },
    { key: "users", label: "Utilisateurs", icon: Users },
    { key: "reports", label: "Signalements", icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-7 w-7 text-primary-600 dark:text-primary-400" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Administration
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-primary-600 text-primary-700 dark:text-primary-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "stats" && <StatsTab />}
      {activeTab === "pending" && <PendingTab />}
      {activeTab === "courses" && <CoursesTab />}
      {activeTab === "users" && <UsersTab />}
      {activeTab === "reports" && <ReportsTab />}
    </div>
  );
}

function StatsTab() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: adminApi.getStats,
  });

  if (isLoading) return <PageLoader />;
  if (!stats) return null;

  const cards = [
    { label: "Utilisateurs", value: stats.total_users, icon: Users, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
    { label: "Ressources totales", value: stats.total_resources, icon: FileText, color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20" },
    { label: "En attente", value: stats.pending_resources, icon: Clock, color: "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20" },
    { label: "Publiées", value: stats.approved_resources, icon: CheckCircle, color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
    { label: "Téléchargements", value: stats.total_downloads, icon: TrendingUp, color: "text-orange-600 bg-orange-50 dark:bg-orange-900/20" },
    { label: "Signalements ouverts", value: stats.open_reports, icon: AlertTriangle, color: "text-red-600 bg-red-50 dark:bg-red-900/20" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label} className="p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.color} mb-3`}>
              <c.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{c.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Répartition par type de ressource
          </h3>
        </CardHeader>
        <CardBody>
          <div className="space-y-3">
            {Object.entries(stats.type_distribution).map(([type, count]) => {
              const max = Math.max(...Object.values(stats.type_distribution));
              const pct = max > 0 ? (count / max) * 100 : 0;
              return (
                <div key={type} className="flex items-center gap-3">
                  <span className="w-24 text-sm text-gray-600 dark:text-gray-400 capitalize">{type}</span>
                  <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-sm font-medium text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function PendingTab() {
  const queryClient = useQueryClient();
  const { data: pending, isLoading } = useQuery({
    queryKey: ["pending-resources"],
    queryFn: () => resourcesApi.listPending(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => resourcesApi.adminUpdate(id, { status: "approved" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Document publié !");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) =>
      resourcesApi.adminUpdate(id, { status: "rejected", rejection_reason: "Ne répond pas aux critères." }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-resources"] });
      toast.success("Document rejeté.");
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-3">
      {!pending?.items.length ? (
        <div className="text-center py-16 text-gray-500">
          <CheckCircle className="mx-auto h-12 w-12 opacity-30 mb-4" />
          <p className="font-medium">Aucun document en attente</p>
        </div>
      ) : (
        pending.items.map((r) => (
          <Card key={r.id} className="flex items-center gap-4 p-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <ResourceTypeBadge type={r.resource_type} />
                <StatusBadge status={r.status} />
              </div>
              <p className="font-medium text-gray-900 dark:text-white truncate">{r.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{formatDate(r.created_at)}</p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button
                size="sm"
                onClick={() => approveMutation.mutate(r.id)}
                isLoading={approveMutation.isPending}
              >
                <CheckCircle className="h-4 w-4" />
                Approuver
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => rejectMutation.mutate(r.id)}
              >
                <XCircle className="h-4 w-4" />
                Rejeter
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

function UsersTab() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.listUsers(),
  });

  const toggleMutation = useMutation({
    mutationFn: (userId: number) => adminApi.toggleActive(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Statut modifié.");
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: string }) =>
      adminApi.updateRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Rôle mis à jour !");
    },
    onError: () => toast.error("Erreur lors de la modification du rôle."),
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <th className="pb-3 pr-4">Utilisateur</th>
            <th className="pb-3 pr-4">Rôle</th>
            <th className="pb-3 pr-4">Inscrit le</th>
            <th className="pb-3">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {users?.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
              <td className="py-3 pr-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{u.full_name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
              </td>
              <td className="py-3 pr-4">
                <select
                  value={u.role}
                  onChange={(e) => roleMutation.mutate({ userId: u.id, role: e.target.value })}
                  className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs px-2 py-1 focus:ring-1 focus:ring-primary-500 text-gray-700 dark:text-gray-300"
                >
                  <option value="visitor">Visiteur</option>
                  <option value="student">Étudiant</option>
                  <option value="contributor">Contributeur</option>
                  <option value="admin">Administrateur</option>
                </select>
              </td>
              <td className="py-3 pr-4 text-gray-500">{formatDate(u.created_at)}</td>
              <td className="py-3">
                <button
                  onClick={() => toggleMutation.mutate(u.id)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    u.is_active
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-red-100 text-red-700 hover:bg-red-200"
                  }`}
                >
                  {u.is_active ? "Actif" : "Désactivé"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CoursesTab() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    credits: 4,
    semester_id: 1,
    teacher_name: "",
  });

  const { data: courses, isLoading } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => coursesApi.list(),
  });

  const addMutation = useMutation({
    mutationFn: () => coursesApi.create(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses-filter"] });
      setShowAdd(false);
      setForm({ name: "", code: "", credits: 4, semester_id: 1, teacher_name: "" });
      toast.success("UE ajoutée avec succès !");
    },
    onError: () => toast.error("Erreur lors de la création de l'UE."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => coursesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses-filter"] });
      toast.success("UE supprimée.");
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          Gestion des Unités d'Enseignement (UE).
        </p>
        <Button size="sm" onClick={() => setShowAdd((v) => !v)}>
          <Plus className="h-4 w-4" />
          {showAdd ? "Fermer" : "Nouvelle UE"}
        </Button>
      </div>

      {showAdd && (
        <Card className="p-4 space-y-3 bg-gray-50 dark:bg-gray-800/50">
          <h4 className="font-semibold text-sm text-gray-900 dark:text-white">Ajouter une Unité d'Enseignement</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Nom de l'UE *"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="ex : Algorithmique Avancée"
            />
            <Input
              label="Code UE *"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
              placeholder="ex : INF201"
            />
            <Input
              label="Crédits (ECTS)"
              type="number"
              value={String(form.credits)}
              onChange={(e) => setForm((f) => ({ ...f, credits: Number(e.target.value) || 0 }))}
            />
            <Input
              label="Enseignant responsable (optionnel)"
              value={form.teacher_name}
              onChange={(e) => setForm((f) => ({ ...f, teacher_name: e.target.value }))}
              placeholder="ex : Pr. Dupont"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)}>Annuler</Button>
            <Button size="sm" onClick={() => addMutation.mutate()} isLoading={addMutation.isPending} disabled={!form.name || !form.code}>
              Enregistrer
            </Button>
          </div>
        </Card>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th className="pb-3 pr-4">Code</th>
              <th className="pb-3 pr-4">Intitulé de l'UE</th>
              <th className="pb-3 pr-4">Crédits</th>
              <th className="pb-3 pr-4">Enseignant</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {courses?.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="py-3 pr-4 font-semibold text-primary-600 dark:text-primary-400">{c.code}</td>
                <td className="py-3 pr-4 text-gray-900 dark:text-white font-medium">{c.name}</td>
                <td className="py-3 pr-4 text-gray-500">{c.credits ? `${c.credits} ECTS` : "—"}</td>
                <td className="py-3 pr-4 text-gray-500">{c.teacher_name || "—"}</td>
                <td className="py-3 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      if (confirm(`Supprimer l'UE ${c.code} ?`)) deleteMutation.mutate(c.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportsTab() {
  const queryClient = useQueryClient();
  const { data: reports, isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => adminApi.listReports("open"),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: number) => adminApi.resolveReport(id, "resolved"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Signalement résolu.");
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-3">
      {!reports?.length ? (
        <div className="text-center py-16 text-gray-500">
          <CheckCircle className="mx-auto h-12 w-12 opacity-30 mb-4" />
          <p className="font-medium">Aucun signalement ouvert</p>
        </div>
      ) : (
        reports.map((r) => (
          <Card key={r.id} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-white capitalize">
                  {r.reason.replace("_", " ")}
                </p>
                {r.detail && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{r.detail}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Ressource #{r.resource_id} · {formatDate(r.created_at)}
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => resolveMutation.mutate(r.id)}
                isLoading={resolveMutation.isPending}
              >
                <CheckCircle className="h-4 w-4" /> Résoudre
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
