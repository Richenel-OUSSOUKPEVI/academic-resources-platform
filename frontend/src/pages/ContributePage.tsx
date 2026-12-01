import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, FileText, CheckCircle, Edit2, Trash2, Clock, Check, X, AlertCircle } from "lucide-react";
import { resourcesApi } from "@/api/resources";
import { coursesApi, academicYearsApi } from "@/api/courses";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ResourceTypeBadge, StatusBadge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { formatDate, RESOURCE_TYPE_LABELS } from "@/utils/format";
import type { ResourceSummary } from "@/types";
import toast from "react-hot-toast";

export function ContributePage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<"new" | "my">("new");

  const [form, setForm] = useState({
    course_id: "",
    title: "",
    resource_type: "exam",
    session: "n/a",
    composition_year: "",
    academic_year_id: "",
    description: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; course_id?: string; file?: string }>({});

  const queryClient = useQueryClient();

  const { data: courses } = useQuery({
    queryKey: ["courses"],
    queryFn: () => coursesApi.list(),
  });
  const { data: years } = useQuery({
    queryKey: ["academic-years"],
    queryFn: () => academicYearsApi.list(),
  });
  const { data: myResources, isLoading: isLoadingMy } = useQuery({
    queryKey: ["my-resources"],
    queryFn: () => resourcesApi.getMy(),
  });

  const mutation = useMutation({
    mutationFn: () => {
      if (!file) throw new Error("Aucun fichier sélectionné.");
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, String(v)); });
      fd.append("file", file);
      return resourcesApi.submit(fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-resources"] });
      setSubmitted(true);
      toast.success("Votre contribution a été soumise !");
    },
    onError: (err: any) => {
      const detail = err?.response?.data?.detail;
      const msg = Array.isArray(detail)
        ? detail.map((d: any) => d?.msg).filter(Boolean).join(" ")
        : typeof detail === "string"
        ? detail
        : !err?.response
        ? "Impossible de joindre le serveur backend (http://localhost:8000)."
        : "Erreur lors de la soumission.";
      toast.error(msg || "Erreur lors de la soumission.");
    },
  });

  const setF = (k: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [k]: e.target.value }));
    if (k === "title" || k === "course_id") {
      setErrors((prev) => ({ ...prev, [k]: undefined }));
    }
  };

  const handleSubmit = () => {
    const nextErrors: { title?: string; course_id?: string; file?: string } = {};
    if (!form.title.trim()) nextErrors.title = "Veuillez saisir le titre du document.";
    if (!form.course_id) nextErrors.course_id = "Veuillez sélectionner une UE.";
    if (!file) nextErrors.file = "Veuillez sélectionner un fichier PDF.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(Object.values(nextErrors)[0]!);
      return;
    }
    mutation.mutate();
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Contribution soumise !
        </h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          Votre document est en attente de validation par un administrateur.
          Vous pouvez suivre son statut dans l'onglet « Mes contributions ».
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => { setSubmitted(false); setActiveTab("my"); }}>
            Voir mes contributions
          </Button>
          <Button onClick={() => { setSubmitted(false); setFile(null); setForm({ course_id: "", title: "", resource_type: "exam", session: "n/a", composition_year: "", academic_year_id: "", description: "" }); }}>
            Soumettre un autre document
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Contribuer à la bibliothèque
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Partagez vos épreuves, corrigés ou supports de cours pour aider les autres étudiants.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab("new")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "new"
              ? "border-primary-600 text-primary-700 dark:text-primary-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <Upload className="h-4 w-4" />
          Nouveau document
        </button>
        <button
          onClick={() => setActiveTab("my")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "my"
              ? "border-primary-600 text-primary-700 dark:text-primary-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <FileText className="h-4 w-4" />
          Mes contributions {myResources?.total ? `(${myResources.total})` : ""}
        </button>
      </div>

      {activeTab === "my" ? (
        <MyContributionsTab resources={myResources?.items ?? []} isLoading={isLoadingMy} />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Informations sur le document
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                label="Titre du document *"
                value={form.title}
                onChange={setF("title")}
                error={errors.title}
                placeholder="ex : Examen Algorithmique S1 — Session normale 2023"
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Type de document *"
                  value={form.resource_type}
                  onChange={setF("resource_type")}
                  options={Object.entries(RESOURCE_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
                />
                <Select
                  label="UE concernée *"
                  value={form.course_id}
                  onChange={setF("course_id")}
                  error={errors.course_id}
                  options={courses?.map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` })) ?? []}
                  placeholder="Sélectionner une UE"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Session"
                  value={form.session}
                  onChange={setF("session")}
                  options={[
                    { value: "n/a", label: "Sans objet" },
                    { value: "normal", label: "Session normale" },
                    { value: "retake", label: "Rattrapage" },
                  ]}
                />
                <Input
                  label="Année de composition"
                  type="number"
                  min={1990}
                  max={new Date().getFullYear()}
                  value={form.composition_year}
                  onChange={setF("composition_year")}
                  placeholder={String(new Date().getFullYear())}
                />
              </div>

              <Select
                label="Année académique"
                value={form.academic_year_id}
                onChange={setF("academic_year_id")}
                options={years?.map((y) => ({ value: y.id, label: y.label })) ?? []}
                placeholder="Sélectionner une année"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (optionnel)
                </label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  value={form.description}
                  onChange={setF("description")}
                  placeholder="Informations complémentaires sur ce document…"
                />
              </div>
            </CardBody>
          </Card>

          {/* Zone de dépôt du fichier */}
          <Card>
            <CardBody>
              <div
                onClick={() => fileRef.current?.click()}
                className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-10 cursor-pointer transition-colors ${
                  file
                    ? "border-green-400 bg-green-50 dark:bg-green-900/10"
                    : "border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10"
                }`}
              >
                {file ? (
                  <>
                    <FileText className="h-10 w-10 text-green-600 mb-2" />
                    <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1_048_576).toFixed(2)} Mo
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-gray-400 mb-2" />
                    <p className="font-medium text-gray-700 dark:text-gray-300">
                      Cliquez pour sélectionner un fichier PDF
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Format PDF uniquement — 50 Mo maximum
                    </p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setErrors((prev) => ({ ...prev, file: undefined }));
                }}
              />
              {errors.file && (
                <p className="mt-2 text-xs text-red-500 text-center">{errors.file}</p>
              )}
            </CardBody>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Annuler
            </Button>
            <Button
              onClick={handleSubmit}
              isLoading={mutation.isPending}
            >
              <Upload className="h-4 w-4" />
              Soumettre le document
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function MyContributionsTab({ resources, isLoading }: { resources: ResourceSummary[]; isLoading: boolean }) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const updateMutation = useMutation({
    mutationFn: ({ id, title }: { id: number; title: string }) =>
      resourcesApi.adminUpdate(id, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-resources"] });
      setEditingId(null);
      toast.success("Document mis à jour !");
    },
    onError: () => toast.error("Erreur lors de la mise à jour."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => resourcesApi.adminDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-resources"] });
      toast.success("Document supprimé.");
    },
  });

  if (isLoading) return <PageLoader />;

  if (resources.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 dark:text-gray-400">
        <FileText className="mx-auto h-12 w-12 opacity-30 mb-3" />
        <p className="font-medium">Vous n'avez pas encore soumis de document.</p>
        <p className="text-sm mt-1">Utilisez l'onglet « Nouveau document » pour ajouter votre première épreuve !</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {resources.map((r) => (
        <Card key={r.id} className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <ResourceTypeBadge type={r.resource_type} />
                <StatusBadge status={r.status} />
              </div>

              {editingId === r.id ? (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 rounded border border-gray-300 dark:border-gray-600 px-2 py-1 text-sm bg-white dark:bg-gray-800"
                  />
                  <Button
                    size="sm"
                    onClick={() => updateMutation.mutate({ id: r.id, title: editTitle })}
                    isLoading={updateMutation.isPending}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Link
                  to={`/resources/${r.id}`}
                  className="font-medium text-gray-900 dark:text-white hover:underline block truncate"
                >
                  {r.title}
                </Link>
              )}

              <p className="text-xs text-gray-500">
                Soumis le {formatDate(r.created_at)} · {r.view_count} vues · {r.download_count} téléchargements
              </p>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              {editingId !== r.id && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingId(r.id);
                    setEditTitle(r.title);
                  }}
                  title="Modifier"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              )}
              {r.status === "pending" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                    if (confirm("Supprimer cette soumission en attente ?")) {
                      deleteMutation.mutate(r.id);
                    }
                  }}
                  title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
