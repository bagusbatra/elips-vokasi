import {
  ALL_PERMISSIONS,
  ALL_PERMISSION_KEYS,
} from "../rbac/permission-catalog.js";
import { hashPassword } from "../../utils/helpers.js";

const now = new Date("2026-01-05T08:00:00.000Z");

function allow(prefixes) {
  return ALL_PERMISSION_KEYS.filter((key) =>
    prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}.`))
  );
}

const ROLE_DEFINITIONS = [
  {
    id: "role-super-admin",
    key: "super_admin",
    name: "Super Admin",
    description: "Kontrol penuh sistem, pengguna, keamanan, dan konfigurasi.",
    permissionKeys: ALL_PERMISSION_KEYS,
    isSystem: true,
  },
  {
    id: "role-akademik",
    key: "akademik",
    name: "Akademik",
    description: "Mengelola program, kurikulum, kelas, dan proses akademik.",
    permissionKeys: allow([
      "dashboard",
      "programs",
      "curriculum",
      "academic-years",
      "cohorts",
      "classes",
      "schedules",
      "students",
      "attendance",
      "assessments",
      "graduation",
      "certificates",
      "reports",
      "branches",
    ]).filter(
      (key) =>
        !["branches.create", "branches.update", "branches.delete"].includes(key)
    ),
    isSystem: true,
  },
  {
    id: "role-marketing",
    key: "marketing",
    name: "Marketing",
    description: "Mengelola lead, kampanye, dan pendaftaran calon siswa.",
    permissionKeys: allow([
      "dashboard",
      "leads",
      "pipeline",
      "followups",
      "campaigns",
      "registrations",
      "referrals",
      "programs",
      "marketing-reports",
    ]),
    isSystem: true,
  },
  {
    id: "role-keuangan",
    key: "keuangan",
    name: "Keuangan",
    description: "Mengelola tagihan, pembayaran, dan laporan keuangan.",
    permissionKeys: allow([
      "dashboard",
      "billing",
      "payments",
      "installments",
      "pricing",
      "discounts",
      "income",
      "expenses",
      "cashflow",
      "finance-reports",
      "programs",
      "students",
    ]),
    isSystem: true,
  },
  {
    id: "role-siswa",
    key: "siswa",
    name: "Siswa",
    description: "Portal belajar siswa: kelas, materi, tugas, nilai, dan pembayaran.",
    permissionKeys: allow([
      "dashboard",
      "my-profile",
      "my-program",
      "my-class",
      "my-schedule",
      "materials",
      "assignments",
      "exams",
      "grades",
      "my-attendance",
      "progress",
      "my-payments",
      "announcements",
      "my-certificates",
    ]),
    isSystem: true,
  },
  {
    id: "role-instruktur",
    key: "instruktur",
    name: "Instruktur",
    description: "Mengelola kelas, materi, tugas, ujian, dan penilaian siswa.",
    permissionKeys: allow([
      "dashboard",
      "teaching-classes",
      "teaching-schedule",
      "instructor-students",
      "instructor-attendance",
      "curriculum-viewer",
      "modules",
      "teaching-materials",
      "instructor-assignments",
      "instructor-exams",
      "grading",
      "evaluations",
      "class-reports",
    ]),
    isSystem: true,
  },
];

const BRANCHES = [
  {
    id: "branch-jkt",
    code: "NT-JKT",
    name: "Cabang Pusat — Jakarta",
    city: "Jakarta",
    address: "Jl. Sudirman Kav. 21, Jakarta Selatan",
    phone: "021-5550101",
    isActive: true,
    createdAt: now.toISOString(),
  },
  {
    id: "branch-bdg",
    code: "NT-BDG",
    name: "Cabang Bandung",
    city: "Bandung",
    address: "Jl. Asia Afrika No. 8, Bandung",
    phone: "022-5550202",
    isActive: true,
    createdAt: now.toISOString(),
  },
  {
    id: "branch-sby",
    code: "NT-SBY",
    name: "Cabang Surabaya",
    city: "Surabaya",
    address: "Jl. Pemuda No. 45, Surabaya",
    phone: "031-5550303",
    isActive: true,
    createdAt: now.toISOString(),
  },
];

const USERS = [
  {
    id: "user-super-admin",
    name: "Bagus Prakoso",
    email: "superadmin@nusantaratech.id",
    password: "admin123",
    branchId: "branch-jkt",
    roleIds: ["role-super-admin"],
    status: "active",
    phone: "0812-1000-0001",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
  {
    id: "user-akademik",
    name: "Ratna Kusumawati",
    email: "akademik@nusantaratech.id",
    password: "akademik123",
    branchId: "branch-jkt",
    roleIds: ["role-akademik"],
    status: "active",
    phone: "0812-1000-0002",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
  {
    id: "user-marketing",
    name: "Fajar Nugroho",
    email: "marketing@nusantaratech.id",
    password: "marketing123",
    branchId: "branch-bdg",
    roleIds: ["role-marketing"],
    status: "active",
    phone: "0812-1000-0003",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
  {
    id: "user-keuangan",
    name: "Sari Wulandari",
    email: "keuangan@nusantaratech.id",
    password: "keuangan123",
    branchId: "branch-jkt",
    roleIds: ["role-keuangan"],
    status: "active",
    phone: "0812-1000-0004",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
  {
    id: "user-siswa",
    name: "Rizky Ananda",
    email: "siswa@nusantaratech.id",
    password: "siswa123",
    branchId: "branch-jkt",
    roleIds: ["role-siswa"],
    status: "active",
    phone: "0812-1000-0005",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
  {
    id: "user-instruktur",
    name: "Dewi Sartika",
    email: "instruktur@nusantaratech.id",
    password: "instruktur123",
    branchId: "branch-bdg",
    roleIds: ["role-instruktur"],
    status: "active",
    phone: "0812-1000-0006",
    createdAt: now.toISOString(),
    lastActiveAt: now.toISOString(),
  },
];

const PROGRAMS = [
  {
    id: "program-se",
    code: "SE-01",
    name: "Software Engineering",
    level: "Diploma Vokasi",
    durationMonths: 12,
    branchId: "branch-jkt",
    tuition: 12500000,
    status: "active",
    description:
      "Full-stack web development dengan standar rekayasa perangkat lunak industri.",
    createdAt: now.toISOString(),
  },
  {
    id: "program-dda",
    code: "DA-01",
    name: "Data & Digital Analytics",
    level: "Diploma Vokasi",
    durationMonths: 12,
    branchId: "branch-jkt",
    tuition: 12500000,
    status: "active",
    description:
      "Analisis data, visualisasi, dan pengambilan keputusan berbasis data bisnis.",
    createdAt: now.toISOString(),
  },
  {
    id: "program-cn",
    code: "CN-01",
    name: "Cloud & Network",
    level: "Diploma Vokasi",
    durationMonths: 12,
    branchId: "branch-bdg",
    tuition: 13500000,
    status: "active",
    description:
      "Infrastruktur jaringan, administrasi server, dan layanan cloud modern.",
    createdAt: now.toISOString(),
  },
];

const ACADEMIC_YEARS = [
  {
    id: "ay-2025",
    code: "2025/2026",
    name: "Tahun Akademik 2025/2026",
    startDate: "2025-07-01",
    endDate: "2026-06-30",
    status: "active",
    isCurrent: true,
    createdAt: now.toISOString(),
  },
  {
    id: "ay-2026",
    code: "2026/2027",
    name: "Tahun Akademik 2026/2027",
    startDate: "2026-07-01",
    endDate: "2027-06-30",
    status: "draft",
    isCurrent: false,
    createdAt: now.toISOString(),
  },
];

export function createSeedData() {
  const permissions = ALL_PERMISSIONS.map((permission) => ({
    id: permission.key,
    key: permission.key,
    name: permission.name,
    module: permission.module,
  }));

  const roles = ROLE_DEFINITIONS.map((role) => ({
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description,
    permissionIds: [...role.permissionKeys],
    isSystem: role.isSystem,
    createdAt: now.toISOString(),
  }));

  const users = USERS.map(({ password, ...user }) => ({
    ...user,
    passwordHash: hashPassword(password),
  }));

  return {
    meta: {
      version: 1,
      seededAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    branches: BRANCHES,
    permissions,
    roles,
    users,
    programs: PROGRAMS,
    academicYears: ACADEMIC_YEARS,
    activityLogs: [
      {
        id: "log-seed",
        userId: "user-super-admin",
        action: "seed",
        entity: "system",
        entityId: "-",
        message: "Sistem diinisialisasi dengan data master awal.",
        createdAt: now.toISOString(),
      },
    ],
  };
}

export const DEFAULT_CREDENTIALS = USERS.map((user) => {
  const role = ROLE_DEFINITIONS.find((item) => item.id === user.roleIds[0]);
  return {
    name: user.name,
    email: user.email,
    password: user.password,
    roleName: role?.name || "Pengguna",
  };
});
