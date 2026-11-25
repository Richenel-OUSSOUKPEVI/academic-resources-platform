import api from "./client";
import type { Course, CourseWithStats, School, Department, Program, AcademicLevel, Semester, AcademicYear } from "@/types";

export const schoolsApi = {
  getSchools: () => api.get<School[]>("/schools").then((r) => r.data),
  getDepartments: (schoolId: number) =>
    api.get<Department[]>(`/schools/${schoolId}/departments`).then((r) => r.data),
  getPrograms: (deptId: number) =>
    api.get<Program[]>(`/schools/departments/${deptId}/programs`).then((r) => r.data),
  getLevels: (programId: number) =>
    api.get<AcademicLevel[]>(`/schools/programs/${programId}/levels`).then((r) => r.data),
  getSemesters: (levelId: number) =>
    api.get<Semester[]>(`/schools/levels/${levelId}/semesters`).then((r) => r.data),
};

export const coursesApi = {
  list: (semesterId?: number) =>
    api
      .get<Course[]>("/courses", { params: semesterId ? { semester_id: semesterId } : undefined })
      .then((r) => r.data),

  getById: (id: number) =>
    api.get<CourseWithStats>(`/courses/${id}`).then((r) => r.data),

  create: (data: {
    semester_id: number;
    name: string;
    code: string;
    credits?: number;
    description?: string;
    teacher_name?: string;
  }) => api.post<Course>("/courses", data).then((r) => r.data),

  update: (id: number, data: Partial<Course>) =>
    api.patch<Course>(`/courses/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete(`/courses/${id}`),
};

export const academicYearsApi = {
  list: () => api.get<AcademicYear[]>("/academic-years").then((r) => r.data),
};
