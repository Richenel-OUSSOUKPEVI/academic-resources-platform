import api from "./client";
import type { Favorite, Rating, Report, ReportReason } from "@/types";

export const interactionsApi = {
  getFavorites: () => api.get<Favorite[]>("/me/favorites").then((r) => r.data),

  addFavorite: (resource_id: number) =>
    api.post<Favorite>("/me/favorites", { resource_id }).then((r) => r.data),

  removeFavorite: (resource_id: number) =>
    api.delete(`/me/favorites/${resource_id}`).then((r) => r.data),

  getDownloads: () =>
    api
      .get<
        Array<{
          id: number;
          resource_id: number;
          downloaded_at: string;
          resource_title?: string;
        }>
      >("/me/downloads")
      .then((r) => r.data),

  createReport: (data: { resource_id: number; reason: ReportReason; detail?: string }) =>
    api.post<Report>("/me/reports", data).then((r) => r.data),

  rateResource: (data: { resource_id: number; score: number; comment?: string }) =>
    api.post<Rating>("/me/ratings", data).then((r) => r.data),
};
