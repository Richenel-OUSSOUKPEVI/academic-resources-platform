import { Outlet, useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Toaster } from "react-hot-toast";
import { cn } from "@/utils/cn";

export function Layout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div
      className={cn(
        "min-h-screen text-gray-900 dark:text-gray-100 relative",
        !isHome && "bg-gray-50 dark:bg-gray-900"
      )}
    >
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer
        className={cn(
          "mt-16 border-t py-8 text-center text-sm transition-colors",
          isHome
            ? "border-white/30 bg-white/75 dark:bg-gray-900/75 backdrop-blur-md text-gray-700 dark:text-gray-300"
            : "border-gray-200 dark:border-gray-700 text-gray-500"
        )}
      >
        © {new Date().getFullYear()} EpreuveHub — Plateforme de ressources pédagogiques
      </footer>
      <Toaster
        position="top-right"
        toastOptions={{
          className: "dark:bg-gray-800 dark:text-white",
          duration: 4000,
        }}
      />
    </div>
  );
}
