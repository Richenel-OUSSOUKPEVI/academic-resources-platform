import api from "./client";
import type { Token, User } from "@/types";

export const authApi = {
  register: (data: { email: string; full_name: string; password: string }) =>
    api.post<User>("/auth/register", data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<Token>("/auth/login", data).then((r) => r.data),

  getMe: () => api.get<User>("/users/me").then((r) => r.data),

  updateMe: (data: { full_name?: string; bio?: string; avatar_url?: string }) =>
    api.patch<User>("/users/me", data).then((r) => r.data),
};
