import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Download,
  Heart,
  HeartOff,
  Flag,
  ArrowLeft,
  FileText,
  Calendar,
  Eye,
  User,
  Star,
} from "lucide-react";
import { resourcesApi } from "@/api/resources";
import { interactionsApi } from "@/api/interactions";
import { Button } from "@/components/ui/Button";
import { ResourceTypeBadge, StatusBadge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { formatDate, formatFileSize, SESSION_LABELS } from "@/utils/format";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import type { ReportReason } from "@/types";

export function ResourceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();

  const [isFav, setIsFav] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("incorrect");
  const [reportDetail, setReportDetail] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const { data: resource, isLoading } = useQuery({
    queryKey: ["resource", id],
    queryFn: () => resourcesApi.getById(Number(id)),
    enabled: !!id,
  });

  const downloadMutation = useMutation({
    mutationFn: () => resourcesApi.getDownloadUrl(Number(id)),
    onSuccess: ({ download_url }) => {
      window.open(download_url, "_blank");
      toast.success("Téléchargement démarré.");
    },
    onError: () => toast.error("Connexion requise pour télécharger."),
  });

  const previewMutation = useMutation({
    mutationFn: () => resourcesApi.getDownloadUrl(Number(id)),
    onSuccess: ({ download_url }) => setPdfUrl(download_url),
    onError: () => toast.error("Connexion requise pour prévisualiser."),
  });

  const favMutation = useMutation({
    mutationFn: () =>
      isFav
        ? interactionsApi.removeFavorite(Number(id))
        : interactionsApi.addFavorite(Number(id)),
    onSuccess: () => {
      setIsFav((v) => !v);
      toast.success(isFav ? "Retiré des favoris." : "Ajouté aux favoris !");
    },
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      interactionsApi.createReport({
        resource_id: Number(id),
        reason: reportReason,
        detail: reportDetail || undefined,
      }),
    onSuccess: () => {
      setReportOpen(false);
      toast.success("Signalement envoyé, merci !");
    },
  });

  if (isLoading) return <PageLoader />;
  if (!resource) return <p className="text-center py-16 text-gray-500">Ressource introuvable.</p>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Retour */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Retour
      </button>

      {/* Carte principale */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap gap-2">
                <ResourceTypeBadge type={resource.resource_type} />
                <StatusBadge status={resource.status} />
                {resource.session !== "n/a" && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                    {SESSION_LABELS[resource.session]}
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {resource.title}
              </h1>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-shrink-0">
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => favMutation.mutate()}
                >
                  {isFav ? (
                    <HeartOff className="h-4 w-4 text-red-500" />
                  ) : (
                    <Heart className="h-4 w-4" />
                  )}
                </Button>
              )}
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReportOpen(true)}
                >
                  <Flag className="h-4 w-4 text-gray-400" />
                </Button>
              )}
            </div>
          </div>

          {/* Métadonnées */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Publié le</p>
              <p className="text-sm font-medium">{formatDate(resource.created_at)}</p>
            </div>
            {resource.composition_year && (
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Année de composition</p>
                <p className="text-sm font-medium">{resource.composition_year}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Taille</p>
              <p className="text-sm font-medium">{formatFileSize(resource.file_size)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Contributeur</p>
              <p className="text-sm font-medium">
                {resource.contributor?.full_name ?? "Anonyme"}
              </p>
            </div>
          </div>

          {/* Compteurs */}
          <div className="flex gap-6 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" /> {resource.view_count} vues
            </span>
            <span className="flex items-center gap-1">
              <Download className="h-4 w-4" /> {resource.download_count} téléchargements
            </span>
          </div>

          {resource.description && (
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              {resource.description}
            </p>
          )}
        </div>

        {/* Boutons d'action */}
        <div className="border-t border-gray-100 dark:border-gray-700 px-6 py-4 flex flex-wrap gap-3">
          {isAuthenticated ? (
            <>
              <Button
                onClick={() => previewMutation.mutate()}
                isLoading={previewMutation.isPending}
                variant="secondary"
              >
                <FileText className="h-4 w-4" />
                Prévisualiser
              </Button>
              <Button
                onClick={() => downloadMutation.mutate()}
                isLoading={downloadMutation.isPending}
              >
                <Download className="h-4 w-4" />
                Télécharger le PDF
              </Button>
            </>
          ) : (
            <p className="text-sm text-gray-500">
              <a href="/login" className="text-primary-600 hover:underline font-medium">Connectez-vous</a>
              {" "}pour télécharger ce document.
            </p>
          )}
        </div>
      </div>

      {/* Visionneuse PDF intégrée */}
      {pdfUrl && (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
            <span className="text-sm text-gray-300 font-medium">
              Prévisualisation PDF
            </span>
            <button
              onClick={() => setPdfUrl(null)}
              className="text-gray-400 hover:text-white text-sm"
            >
              Fermer
            </button>
          </div>
          <iframe
            src={pdfUrl}
            title="Prévisualisation PDF"
            className="w-full h-[70vh] border-0"
          />
        </div>
      )}

      {/* Modal signalement */}
      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Signaler un problème"
      >
        <div className="space-y-4">
          <Select
            label="Motif du signalement"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value as ReportReason)}
            options={[
              { value: "incorrect", label: "Contenu incorrect" },
              { value: "unreadable", label: "Document illisible" },
              { value: "wrong_file", label: "Mauvais fichier" },
              { value: "duplicate", label: "Doublon" },
              { value: "other", label: "Autre" },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Détails (optionnel)
            </label>
            <textarea
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              value={reportDetail}
              onChange={(e) => setReportDetail(e.target.value)}
              placeholder="Décrivez le problème…"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              onClick={() => reportMutation.mutate()}
              isLoading={reportMutation.isPending}
            >
              Envoyer le signalement
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
