import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Search,
  Bell,
  Moon,
  Sun,
  User,
  LogOut,
  Menu,
  X,
  Upload,
  LayoutDashboard,
  Shield,
} from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-700 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-primary-700 dark:text-primary-400">
          <BookOpen className="h-6 w-6" />
          <span className="hidden sm:inline">EpreuveHub</span>
        </Link>

        {/* Search bar */}
        <Link
          to="/library"
          className="hidden sm:flex flex-1 mx-8 max-w-md items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 hover:border-primary-400 hover:bg-white transition dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
        >
          <Search className="h-4 w-4" />
          <span>Rechercher une épreuve, une UE…</span>
        </Link>

        {/* Actions desktop */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={toggle}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label="Changer le thème"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isAuthenticated ? (
            <>
              {user?.role === "admin" && (
                <Link to="/admin">
                  <Button variant="ghost" size="sm">
                    <Shield className="h-4 w-4" />
                    Admin
                  </Button>
                </Link>
              )}
              <Link to="/contribute">
                <Button variant="secondary" size="sm">
                  <Upload className="h-4 w-4" />
                  Contribuer
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Tableau de bord
                </Button>
              </Link>
              <div className="relative group">
                <button className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300 font-semibold text-sm">
                    {user?.full_name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:block text-sm text-gray-700 dark:text-gray-300 max-w-[120px] truncate">
                    {user?.full_name}
                  </span>
                </button>
                {/* Dropdown */}
                <div className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-gray-200 bg-white shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all dark:border-gray-700 dark:bg-gray-800">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-t-xl dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <User className="h-4 w-4" /> Mon profil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-b-xl dark:hover:bg-red-900/20"
                  >
                    <LogOut className="h-4 w-4" /> Déconnexion
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Connexion</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Inscription</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="sm:hidden rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900 space-y-1">
          <Link to="/library" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMenuOpen(false)}>
            Bibliothèque
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMenuOpen(false)}>
                Tableau de bord
              </Link>
              <Link to="/contribute" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMenuOpen(false)}>
                Contribuer
              </Link>
              {user?.role === "admin" && (
                <Link to="/admin" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMenuOpen(false)}>
                  Administration
                </Link>
              )}
              <button onClick={handleLogout} className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Connexion</Link>
              <Link to="/register" className="block rounded-lg px-3 py-2 text-sm font-medium bg-primary-600 text-white" onClick={() => setMenuOpen(false)}>Inscription</Link>
            </>
          )}
          <button onClick={toggle} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 w-full">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Mode clair" : "Mode sombre"}
          </button>
        </nav>
      )}
    </header>
  );
}
