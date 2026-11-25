import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";

/**
 * Redirige vers /login si l'utilisateur n'est pas authentifié
 * ou n'a pas le rôle requis.
 */
export function useRequireAuth(requiredRole?: UserRole) {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }
    if (requiredRole && user?.role !== requiredRole) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, user, requiredRole, navigate]);
}
