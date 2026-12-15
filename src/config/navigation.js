import { hasPermission } from "../core/rbac/rbac.js";

/**
 * Navigation is declared once and filtered by permission.
 * Role names never appear here — only permission requirements.
 */
export const NAV_SECTIONS = [
  {
    label: "Utama",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: "dashboard",
        route: "dashboard",
        permission: "dashboard.view",
      },
    ],
  },
  {
    label: "Sistem",
    items: [
      { id: "users", label: "Pengguna", icon: "users", route: "users", permission: "users.view" },
      { id: "roles", label: "Role & Permission", icon: "shield", route: "roles", permission: "roles.view" },
      { id: "branches", label: "Cabang", icon: "building", route: "branches", permission: "branches.view" },
      { id: "activity", label: "Activity Log", icon: "activity", route: "activity", permission: "activity.view" },
      { id: "settings", label: "Pengaturan Sistem", icon: "settings", permission: "settings.view", soon: true },
      { id: "reports", label: "Laporan Global", icon: "chart", permission: "reports.view", soon: true },
      { id: "ui-kit", label: "UI Kit (dev)", icon: "layers", route: "ui-kit", permission: "settings.view" },
    ],
  },
  {
    label: "Akademik",
    items: [
      { id: "programs", label: "Program Studi", icon: "book", route: "programs", permission: "programs.view" },
      { id: "curriculum", label: "Kurikulum", icon: "layers", permission: "curriculum.view", soon: true },
      { id: "academic-years", label: "Tahun Akademik", icon: "calendar", route: "academic-years", permission: "academic-years.view" },
      { id: "cohorts", label: "Angkatan", icon: "graduation", route: "cohorts", permission: "cohorts.view" },
      { id: "classes", label: "Kelas", icon: "grid", route: "classes", permission: "classes.view" },
      { id: "schedules", label: "Jadwal", icon: "clock", route: "schedules", permission: "schedules.view" },
      { id: "students", label: "Data Siswa", icon: "users", route: "students", permission: "students.view" },
      { id: "attendance", label: "Presensi", icon: "calendar", permission: "attendance.view", soon: true },
      { id: "assessments", label: "Penilaian", icon: "file-text", permission: "assessments.view", soon: true },
      { id: "graduation", label: "Kelulusan", icon: "graduation", permission: "graduation.view", soon: true },
      { id: "certificates", label: "Sertifikat", icon: "star", permission: "certificates.view", soon: true },
    ],
  },
  {
    label: "Marketing",
    items: [
      { id: "leads", label: "Lead", icon: "users", route: "leads", permission: "leads.view" },
      { id: "pipeline", label: "Pipeline", icon: "chart", route: "pipeline", permission: "pipeline.view" },
      { id: "followups", label: "Follow-up", icon: "message", route: "followups", permission: "followups.view" },
      { id: "campaigns", label: "Kampanye", icon: "sparkles", permission: "campaigns.view", soon: true },
      { id: "registrations", label: "Pendaftaran", icon: "file-text", route: "registrations", permission: "registrations.view" },
      { id: "referrals", label: "Referral", icon: "percent", permission: "referrals.view", soon: true },
      { id: "marketing-reports", label: "Laporan Marketing", icon: "chart", permission: "marketing-reports.view", soon: true },
    ],
  },
  {
    label: "Keuangan",
    items: [
      { id: "billing", label: "Tagihan", icon: "receipt", route: "billing", permission: "billing.view" },
      { id: "payments", label: "Pembayaran", icon: "wallet", permission: "payments.view", soon: true },
      { id: "verification", label: "Verifikasi", icon: "shield", permission: "payments.verify", soon: true },
      { id: "installments", label: "Cicilan", icon: "credit-card", permission: "installments.view", soon: true },
      { id: "pricing", label: "Harga Program", icon: "cash", permission: "pricing.view", soon: true },
      { id: "discounts", label: "Diskon", icon: "percent", permission: "discounts.view", soon: true },
      { id: "income", label: "Pemasukan", icon: "wallet", permission: "income.view", soon: true },
      { id: "expenses", label: "Pengeluaran", icon: "receipt", permission: "expenses.view", soon: true },
      { id: "cashflow", label: "Arus Kas", icon: "chart", permission: "cashflow.view", soon: true },
      { id: "finance-reports", label: "Laporan Keuangan", icon: "file-text", permission: "finance-reports.view", soon: true },
    ],
  },
  {
    label: "Portal Siswa",
    items: [
      { id: "my-profile", label: "Biodata", icon: "user", permission: "my-profile.view", soon: true },
      { id: "my-program", label: "Program Saya", icon: "book", permission: "my-program.view", soon: true },
      { id: "my-class", label: "Kelas Saya", icon: "grid", permission: "my-class.view", soon: true },
      { id: "my-schedule", label: "Jadwal", icon: "calendar", permission: "my-schedule.view", soon: true },
      { id: "materials", label: "Materi", icon: "folder", permission: "materials.view", soon: true },
      { id: "assignments", label: "Tugas", icon: "file-text", permission: "assignments.view", soon: true },
      { id: "exams", label: "Ujian", icon: "play", permission: "exams.view", soon: true },
      { id: "grades", label: "Nilai", icon: "chart", permission: "grades.view", soon: true },
      { id: "my-attendance", label: "Presensi", icon: "calendar", permission: "my-attendance.view", soon: true },
      { id: "progress", label: "Progress", icon: "activity", permission: "progress.view", soon: true },
      { id: "my-payments", label: "Keuangan Saya", icon: "wallet", permission: "my-payments.view", soon: true },
      { id: "announcements", label: "Pengumuman", icon: "bell", permission: "announcements.view", soon: true },
      { id: "my-certificates", label: "Sertifikat", icon: "star", permission: "my-certificates.view", soon: true },
    ],
  },
  {
    label: "Portal Instruktur",
    items: [
      { id: "teaching-classes", label: "Kelas Saya", icon: "grid", permission: "teaching-classes.view", soon: true },
      { id: "teaching-schedule", label: "Jadwal Mengajar", icon: "calendar", permission: "teaching-schedule.view", soon: true },
      { id: "instructor-students", label: "Siswa Kelas", icon: "users", permission: "instructor-students.view", soon: true },
      { id: "instructor-attendance", label: "Presensi", icon: "calendar", permission: "instructor-attendance.manage", soon: true },
      { id: "curriculum-viewer", label: "Kurikulum", icon: "layers", permission: "curriculum-viewer.view", soon: true },
      { id: "modules", label: "Modul", icon: "folder", permission: "modules.manage", soon: true },
      { id: "teaching-materials", label: "Materi", icon: "folder", permission: "teaching-materials.manage", soon: true },
      { id: "instructor-assignments", label: "Tugas", icon: "file-text", permission: "instructor-assignments.manage", soon: true },
      { id: "instructor-exams", label: "Ujian", icon: "play", permission: "instructor-exams.manage", soon: true },
      { id: "grading", label: "Penilaian", icon: "chart", permission: "grading.manage", soon: true },
      { id: "evaluations", label: "Evaluasi", icon: "star", permission: "evaluations.manage", soon: true },
      { id: "class-reports", label: "Laporan Kelas", icon: "file-text", permission: "class-reports.view", soon: true },
    ],
  },
];

export function buildNavigation(user) {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => hasPermission(user, item.permission)),
  })).filter((section) => section.items.length > 0);
}

export function findNavItem(routeId) {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((entry) => entry.id === routeId);
    if (item) return item;
  }
  return null;
}
