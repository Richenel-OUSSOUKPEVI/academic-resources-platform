// ─── Utilisateurs ─────────────────────────────────────────────────────────────

export type UserRole = "visitor" | "student" | "contributor" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// ─── Structure pédagogique ────────────────────────────────────────────────────

export interface School {
  id: number;
  name: string;
  acronym: string;
  description: string | null;
  logo_url: string | null;
  created_at: string;
}

export interface Department {
  id: number;
  school_id: number;
  name: string;
  code: string;
  description: string | null;
  created_at: string;
}

export interface Program {
  id: number;
  department_id: number;
  name: string;
  code: string;
  level_count: number;
  description: string | null;
  created_at: string;
}

export interface AcademicLevel {
  id: number;
  program_id: number;
  name: string;
  code: string;
  order_index: number;
  created_at: string;
}

export interface Semester {
  id: number;
  academic_level_id: number;
  name: string;
  code: string;
  order_index: number;
  created_at: string;
}

export interface AcademicYear {
  id: number;
  label: string;
  start_year: number;
  end_year: number;
  is_current: boolean;
  created_at: string;
}

// ─── Cours (UE) ───────────────────────────────────────────────────────────────

export interface Course {
  id: number;
  semester_id: number;
  name: string;
  code: string;
  credits: number | null;
  coefficient: number | null;
  description: string | null;
  teacher_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseWithStats extends Course {
  resource_count: number;
  approved_resource_count: number;
}

// ─── Ressources ───────────────────────────────────────────────────────────────

export type ResourceType = "exam" | "correction" | "course" | "td" | "tp" | "revision" | "other";
export type ResourceSession = "normal" | "retake" | "n/a";
export type ResourceStatus = "pending" | "approved" | "rejected";

export interface ContributorInfo {
  id: number;
  full_name: string;
  avatar_url: string | null;
}

export interface Resource {
  id: number;
  course_id: number;
  academic_year_id: number | null;
  contributor_id: number | null;
  title: string;
  slug: string;
  resource_type: ResourceType;
  session: ResourceSession;
  composition_year: number | null;
  description: string | null;
  file_size: number | null;
  mime_type: string;
  original_filename: string | null;
  status: ResourceStatus;
  view_count: number;
  download_count: number;
  created_at: string;
  updated_at: string;
  contributor: ContributorInfo | null;
}

export interface ResourceSummary {
  id: number;
  title: string;
  slug: string;
  resource_type: ResourceType;
  session: ResourceSession;
  composition_year: number | null;
  status: ResourceStatus;
  view_count: number;
  download_count: number;
  created_at: string;
  course_id: number;
  academic_year_id: number | null;
}

export interface PaginatedResources {
  total: number;
  page: number;
  page_size: number;
  pages: number;
  items: ResourceSummary[];
}

// ─── Interactions ─────────────────────────────────────────────────────────────

export type ReportReason = "incorrect" | "unreadable" | "wrong_file" | "duplicate" | "other";
export type ReportStatus = "open" | "resolved" | "dismissed";

export interface Favorite {
  id: number;
  resource_id: number;
  created_at: string;
}

export interface Report {
  id: number;
  resource_id: number;
  reason: ReportReason;
  detail: string | null;
  status: ReportStatus;
  admin_note: string | null;
  created_at: string;
}

export interface Rating {
  id: number;
  resource_id: number;
  score: number;
  comment: string | null;
  created_at: string;
}

// ─── Statistiques admin ───────────────────────────────────────────────────────

export interface DashboardStats {
  total_users: number;
  total_resources: number;
  pending_resources: number;
  approved_resources: number;
  total_downloads: number;
  open_reports: number;
  type_distribution: Record<ResourceType, number>;
}

// ─── Utilitaires ──────────────────────────────────────────────────────────────

export interface ApiError {
  detail: string;
}

export interface SearchFilters {
  q?: string;
  course_id?: number;
  semester_id?: number;
  academic_level_id?: number;
  program_id?: number;
  academic_year_id?: number;
  resource_type?: ResourceType;
  composition_year?: number;
  page?: number;
  page_size?: number;
}
