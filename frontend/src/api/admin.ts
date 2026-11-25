import api from "./client";
import type { DashboardStats, Report, ReportStatus, User } from "@/types";

export const adminApi = {
  getStats: () => api.get<DashboardStats>("/admin/stats").then((r) => r.data),

  listUsers: (skip = 0, limit = 50) =>
    api.get<User[]>("/users", { params: { skip, limit } }).then((r) => r.data),

  updateRole: (userId: number, role: string) =>
    api.patch<User>(`/users/${userId}/role`, { role }).then((r) => r.data),

  toggleActive: (userId: number) =>
    api.patch<User>(`/users/${userId}/toggle-active`).then((r) => r.data),

  listReports: (status: ReportStatus = "open") =>
    api.get<Report[]>("/admin/reports", { params: { status } }).then((r) => r.data),

  resolveReport: (reportId: number, status: ReportStatus, admin_note?: string) =>
    api
      .patch<Report>(`/admin/reports/${reportId}`, null, {
        params: { new_status: status, admin_note },
      })
      .then((r) => r.data),
};
