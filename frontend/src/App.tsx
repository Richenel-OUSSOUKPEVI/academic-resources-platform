import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuthStore } from "@/store/authStore";

import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { LibraryPage } from "@/pages/LibraryPage";
import { ResourceDetailPage } from "@/pages/ResourceDetailPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ContributePage } from "@/pages/ContributePage";
import { FavoritesPage } from "@/pages/FavoritesPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AdminPage } from "@/pages/AdminPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

export default function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);

  // Restaure la session au démarrage si un token existe
  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* ── Routes publiques ─────────────────────────────────────── */}
            <Route index element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/resources/:id" element={<ResourceDetailPage />} />

            {/* ── Routes authentifiées (tout rôle connecté) ────────────── */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* ── Routes contributeur & propositions étudiant ─────────── */}
            <Route element={<ProtectedRoute roles={["student", "contributor", "admin"]} />}>
              <Route path="/contribute" element={<ContributePage />} />
            </Route>

            {/* ── Routes administrateur ─────────────────────────────────── */}
            <Route element={<ProtectedRoute roles={["admin"]} />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>

            {/* ── 404 ───────────────────────────────────────────────────── */}
            <Route
              path="*"
              element={
                <div className="text-center py-24">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
                  <p className="text-gray-500">Cette page n'existe pas.</p>
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
