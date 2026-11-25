import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Toaster } from "react-hot-toast";

export function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="mt-16 border-t border-gray-200 dark:border-gray-700 py-8 text-center text-sm text-gray-500">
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
