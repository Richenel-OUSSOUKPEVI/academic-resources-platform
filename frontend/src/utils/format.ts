import { formatDistanceToNow, format } from "date-fns";
import { fr } from "date-fns/locale";
import type { ResourceType, ResourceSession } from "@/types";

export function formatDate(iso: string): string {
  return format(new Date(iso), "d MMM yyyy", { locale: fr });
}

export function formatRelative(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true, locale: fr });
}

export function formatFileSize(bytes: number | null): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / 1_048_576).toFixed(1)} Mo`;
}

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  exam: "Épreuve",
  correction: "Corrigé",
  course: "Cours",
  td: "TD",
  tp: "TP",
  revision: "Fiche de révision",
  other: "Autre",
};

export const RESOURCE_TYPE_COLORS: Record<ResourceType, string> = {
  exam: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  correction: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  course: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  td: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  tp: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  revision: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
};

export const SESSION_LABELS: Record<ResourceSession, string> = {
  normal: "Session normale",
  retake: "Rattrapage",
  "n/a": "—",
};
