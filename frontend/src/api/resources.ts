import api from "./client";
import type {
  PaginatedResources,
  Resource,
  ResourceType,
  SearchFilters,
} from "@/types";

export const resourcesApi = {
  search: (filters: SearchFilters) =>
    api.get<PaginatedResources>("/resources", { params: filters }).then((r) => r.data),

  getById: (id: number) =>
    api.get<Resource>(`/resources/${id}`).then((r) => r.data),

  getPreviewUrl: (id: number) =>
    api.get<{ preview_url: string }>(`/resources/${id}/preview`).then((r) => r.data),

  getDownloadUrl: (id: number) =>
    api.get<{ download_url: string }>(`/resources/${id}/download`).then((r) => r.data),

  submit: (formData: FormData) =>
    api
      .post<Resource>("/resources/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),

  adminUpdate: (
    id: number,
    data: {
      status?: "pending" | "approved" | "rejected";
      rejection_reason?: string;
      title?: string;
      description?: string;
    }
  ) => api.patch<Resource>(`/resources/${id}`, data).then((r) => r.data),

  adminDelete: (id: number) => api.delete(`/resources/${id}`),

  listPending: (page = 1) =>
    api
      .get<PaginatedResources>("/resources/pending", { params: { page } })
      .then((r) => r.data),

  getMy: (page = 1) =>
    api
      .get<PaginatedResources>("/resources/my", { params: { page } })
      .then((r) => r.data),
};
