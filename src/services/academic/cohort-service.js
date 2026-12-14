import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { isDateRangeValid } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

export const COHORT_STATUSES = [
  { value: "planned", label: "Direncanakan", variant: "neutral" },
  { value: "open", label: "Pendaftaran", variant: "info" },
  { value: "ongoing", label: "Berjalan", variant: "success" },
  { value: "completed", label: "Selesai", variant: "brand" },
  { value: "cancelled", label: "Dibatalkan", variant: "danger" },
];

const STATUS_VALUES = COHORT_STATUSES.map((status) => status.value);

function decorate(db, cohort) {
  const program = db.programs.find((item) => item.id === cohort.programId);
  const year = db.academicYears.find((item) => item.id === cohort.academicYearId);
  const branch = db.branches.find((item) => item.id === cohort.branchId);
  const studentCount = (db.students || []).filter(
    (student) =>
      student.programId === cohort.programId &&
      student.academicYearId === cohort.academicYearId &&
      student.branchId === cohort.branchId &&
      student.status === "active"
  ).length;
  const classCount = (db.classes || []).filter(
    (item) => item.cohortId === cohort.id
  ).length;

  return {
    ...cohort,
    programName: program?.name || "—",
    programCode: program?.code || "",
    academicYearCode: year?.code || "—",
    academicYearName: year?.name || "—",
    branchName: branch?.name || "—",
    studentCount,
    classCount,
  };
}

export function listCohorts({ status = "", branchId = "" } = {}) {
  const db = getDb();
  return (db.cohorts || [])
    .filter((cohort) => !status || cohort.status === status)
    .filter((cohort) => !branchId || cohort.branchId === branchId)
    .map((cohort) => decorate(db, cohort))
    .sort((a, b) => {
      const start = String(b.startDate || "").localeCompare(String(a.startDate || ""));
      return start || b.createdAt.localeCompare(a.createdAt);
    });
}

export function getCohort(id) {
  const db = getDb();
  const cohort = (db.cohorts || []).find((item) => item.id === id);
  return cohort ? decorate(db, cohort) : null;
}

function normalize(payload) {
  return {
    code: String(payload.code || "").trim().toUpperCase(),
    name: String(payload.name || "").trim(),
    programId: payload.programId || "",
    academicYearId: payload.academicYearId || "",
    branchId: payload.branchId || "",
    capacity: Math.max(0, Math.round(Number(payload.capacity) || 0)),
    startDate: payload.startDate || "",
    endDate: payload.endDate || "",
    status: STATUS_VALUES.includes(payload.status) ? payload.status : "planned",
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data, db, ignoreId = null) {
  if (data.code.length < 2) throw new Error("Kode angkatan minimal 2 karakter.");
  if (data.name.length < 3) throw new Error("Nama angkatan minimal 3 karakter.");
  if (!db.programs.some((item) => item.id === data.programId)) {
    throw new Error("Program studi wajib dipilih.");
  }
  if (!db.academicYears.some((item) => item.id === data.academicYearId)) {
    throw new Error("Tahun akademik wajib dipilih.");
  }
  if (!db.branches.some((item) => item.id === data.branchId)) {
    throw new Error("Cabang wajib dipilih.");
  }
  if (data.capacity < 1) throw new Error("Kapasitas angkatan minimal 1 siswa.");
  if (!isDateRangeValid(data.startDate, data.endDate)) {
    throw new Error("Tanggal selesai harus setelah tanggal mulai.");
  }
  if (
    (db.cohorts || []).some(
      (item) => item.code === data.code && item.id !== ignoreId
    )
  ) {
    throw new Error("Kode angkatan sudah digunakan.");
  }
}

export function createCohort(payload) {
  const db = getDb();
  const data = normalize(payload);
  assertValid(data, db);

  const cohort = {
    id: uid("cohort"),
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((database) => {
    database.cohorts = database.cohorts || [];
    database.cohorts.push(cohort);
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "cohort",
    entityId: cohort.id,
    message: `Menambahkan angkatan ${cohort.name}.`,
  });

  return getCohort(cohort.id);
}

export function updateCohort(id, payload) {
  const db = getDb();
  const existing = (db.cohorts || []).find((item) => item.id === id);
  if (!existing) throw new Error("Angkatan tidak ditemukan.");

  const data = normalize(payload);
  assertValid(data, db, id);

  updateDb((database) => {
    const target = (database.cohorts || []).find((item) => item.id === id);
    Object.assign(target, data, { updatedAt: nowIso() });
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "cohort",
    entityId: id,
    message: `Memperbarui angkatan ${data.name}.`,
  });

  return getCohort(id);
}

export function deleteCohort(id, actorId) {
  const db = getDb();
  const cohort = (db.cohorts || []).find((item) => item.id === id);
  if (!cohort) throw new Error("Angkatan tidak ditemukan.");

  const classCount = (db.classes || []).filter((item) => item.cohortId === id).length;
  if (classCount > 0) {
    throw new Error("Angkatan yang sudah memiliki kelas tidak dapat dihapus.");
  }

  updateDb((database) => {
    database.cohorts = (database.cohorts || []).filter((item) => item.id !== id);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "cohort",
    entityId: id,
    message: `Menghapus angkatan ${cohort.name}.`,
  });

  return true;
}
