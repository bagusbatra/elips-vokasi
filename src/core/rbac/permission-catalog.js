/**
 * Central permission catalog. Permissions are the single source of truth
 * for authorization — never check role names directly in feature code.
 */
export const PERMISSION_GROUPS = [
  {
    module: "Dashboard",
    permissions: [{ key: "dashboard.view", name: "Lihat dashboard" }],
  },
  {
    module: "Pengguna",
    permissions: [
      { key: "users.view", name: "Lihat pengguna" },
      { key: "users.create", name: "Tambah pengguna" },
      { key: "users.update", name: "Ubah pengguna" },
      { key: "users.delete", name: "Hapus pengguna" },
    ],
  },
  {
    module: "Role & Permission",
    permissions: [
      { key: "roles.view", name: "Lihat role" },
      { key: "roles.manage", name: "Kelola role & permission" },
    ],
  },
  {
    module: "Cabang",
    permissions: [
      { key: "branches.view", name: "Lihat cabang" },
      { key: "branches.create", name: "Tambah cabang" },
      { key: "branches.update", name: "Ubah cabang" },
      { key: "branches.delete", name: "Hapus cabang" },
    ],
  },
  {
    module: "Sistem",
    permissions: [
      { key: "settings.view", name: "Lihat pengaturan sistem" },
      { key: "settings.manage", name: "Kelola pengaturan sistem" },
      { key: "activity.view", name: "Lihat activity log" },
      { key: "reports.view", name: "Lihat laporan" },
    ],
  },
  {
    module: "Program Studi",
    permissions: [
      { key: "programs.view", name: "Lihat program studi" },
      { key: "programs.create", name: "Tambah program studi" },
      { key: "programs.update", name: "Ubah program studi" },
      { key: "programs.delete", name: "Hapus program studi" },
    ],
  },
  {
    module: "Kurikulum",
    permissions: [
      { key: "curriculum.view", name: "Lihat kurikulum" },
      { key: "curriculum.manage", name: "Kelola kurikulum" },
    ],
  },
  {
    module: "Tahun Akademik",
    permissions: [
      { key: "academic-years.view", name: "Lihat tahun akademik" },
      { key: "academic-years.manage", name: "Kelola tahun akademik" },
    ],
  },
  {
    module: "Angkatan",
    permissions: [
      { key: "cohorts.view", name: "Lihat angkatan" },
      { key: "cohorts.manage", name: "Kelola angkatan" },
    ],
  },
  {
    module: "Kelas",
    permissions: [
      { key: "classes.view", name: "Lihat kelas" },
      { key: "classes.manage", name: "Kelola kelas" },
    ],
  },
  {
    module: "Jadwal",
    permissions: [
      { key: "schedules.view", name: "Lihat jadwal" },
      { key: "schedules.manage", name: "Kelola jadwal" },
    ],
  },
  {
    module: "Data Siswa",
    permissions: [
      { key: "students.view", name: "Lihat data siswa" },
      { key: "students.manage", name: "Kelola data siswa" },
    ],
  },
  {
    module: "Presensi",
    permissions: [
      { key: "attendance.view", name: "Lihat presensi" },
      { key: "attendance.manage", name: "Kelola presensi" },
    ],
  },
  {
    module: "Penilaian",
    permissions: [
      { key: "assessments.view", name: "Lihat penilaian" },
      { key: "assessments.manage", name: "Kelola penilaian" },
    ],
  },
  {
    module: "Kelulusan & Sertifikat",
    permissions: [
      { key: "graduation.view", name: "Lihat kelulusan" },
      { key: "graduation.manage", name: "Kelola kelulusan" },
      { key: "certificates.view", name: "Lihat sertifikat" },
      { key: "certificates.manage", name: "Terbitkan sertifikat" },
    ],
  },
  {
    module: "Marketing",
    permissions: [
      { key: "leads.view", name: "Lihat lead" },
      { key: "leads.manage", name: "Kelola lead" },
      { key: "pipeline.view", name: "Lihat pipeline" },
      { key: "followups.view", name: "Lihat follow-up" },
      { key: "followups.manage", name: "Kelola follow-up" },
      { key: "campaigns.view", name: "Lihat kampanye" },
      { key: "campaigns.manage", name: "Kelola kampanye" },
      { key: "registrations.view", name: "Lihat pendaftaran" },
      { key: "registrations.manage", name: "Kelola pendaftaran" },
      { key: "referrals.view", name: "Lihat referral" },
      { key: "marketing-reports.view", name: "Lihat laporan marketing" },
    ],
  },
  {
    module: "Keuangan",
    permissions: [
      { key: "billing.view", name: "Lihat tagihan" },
      { key: "billing.manage", name: "Kelola tagihan" },
      { key: "payments.view", name: "Lihat pembayaran" },
      { key: "payments.manage", name: "Catat pembayaran" },
      { key: "payments.verify", name: "Verifikasi pembayaran" },
      { key: "installments.view", name: "Lihat cicilan" },
      { key: "installments.manage", name: "Kelola cicilan" },
      { key: "pricing.view", name: "Lihat harga program" },
      { key: "pricing.manage", name: "Kelola harga program" },
      { key: "discounts.view", name: "Lihat diskon" },
      { key: "discounts.manage", name: "Kelola diskon" },
      { key: "income.view", name: "Lihat pemasukan" },
      { key: "income.manage", name: "Kelola pemasukan" },
      { key: "expenses.view", name: "Lihat pengeluaran" },
      { key: "expenses.manage", name: "Kelola pengeluaran" },
      { key: "cashflow.view", name: "Lihat arus kas" },
      { key: "finance-reports.view", name: "Lihat laporan keuangan" },
    ],
  },
  {
    module: "Portal Siswa",
    permissions: [
      { key: "my-profile.view", name: "Lihat biodata" },
      { key: "my-program.view", name: "Lihat program saya" },
      { key: "my-class.view", name: "Lihat kelas saya" },
      { key: "my-schedule.view", name: "Lihat jadwal saya" },
      { key: "materials.view", name: "Akses materi" },
      { key: "assignments.view", name: "Lihat tugas" },
      { key: "exams.view", name: "Ikuti ujian" },
      { key: "grades.view", name: "Lihat nilai" },
      { key: "my-attendance.view", name: "Lihat presensi saya" },
      { key: "progress.view", name: "Lihat progress belajar" },
      { key: "my-payments.view", name: "Lihat tagihan saya" },
      { key: "announcements.view", name: "Lihat pengumuman" },
      { key: "my-certificates.view", name: "Lihat sertifikat saya" },
    ],
  },
  {
    module: "Portal Instruktur",
    permissions: [
      { key: "teaching-classes.view", name: "Lihat kelas yang diampu" },
      { key: "teaching-schedule.view", name: "Lihat jadwal mengajar" },
      { key: "instructor-students.view", name: "Lihat siswa kelas" },
      { key: "instructor-attendance.manage", name: "Presensi siswa" },
      { key: "curriculum-viewer.view", name: "Lihat kurikulum kelas" },
      { key: "modules.manage", name: "Kelola modul pembelajaran" },
      { key: "teaching-materials.manage", name: "Kelola materi" },
      { key: "instructor-assignments.manage", name: "Kelola tugas" },
      { key: "instructor-exams.manage", name: "Kelola ujian" },
      { key: "grading.manage", name: "Beri nilai" },
      { key: "evaluations.manage", name: "Evaluasi siswa" },
      { key: "class-reports.view", name: "Lihat laporan kelas" },
    ],
  },
];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => ({
    ...permission,
    module: group.module,
  }))
);

export const ALL_PERMISSION_KEYS = ALL_PERMISSIONS.map(
  (permission) => permission.key
);
