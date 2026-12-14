import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { isDateRangeValid } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

export const CLASS_STATUSES = [
  { value: "planned", label: "Direncanakan", variant: "neutral" },
  { value: "active", label: "Berjalan", variant: "success" },
  { value: "paused", label: "Ditunda", variant: "warning" },
  { value: "completed", label: "Selesai", variant: "brand" },
  { value: "cancelled", label: "Dibatalkan", variant: "danger" },
];

export const CLASS_SHIFTS = [
  { value: "morning", label: "Pagi" },
  { value: "afternoon", label: "Siang" },
  { value: "evening", label: "Sore" },
];

const STATUS_VALUES = CLASS_STATUSES.map((status) => status.value);
const SHIFT_VALUES = CLASS_SHIFTS.map((shift) => shift.value);

function decorate(db, item) {
  const cohort = (db.cohorts || []).find((entry) => entry.id === item.cohortId);
  const program = db.programs.find(
    (entry) => entry.id === (cohort?.programId || "")
  );
  const year = db.academicYears.find(
    (entry) => entry.id === (cohort?.academicYearId || "")
  );
  const branch = db.branches.find(
    (entry) => entry.id === (cohort?.branchId || "")
  );
  const instructor = db.users.find(
    (entry) => entry.id === item.instructorId
  );
  const cohortStudentCount = cohort
    ? (db.students || []).filter(
        (student) =>
          student.programId === cohort.programId &&
          student.academicYearId === cohort.academicYearId &&
          student.branchId === cohort.branchId &&
          student.status === "active"
      ).length
    : 0;

  return {
    ...item,
    cohortCode: cohort?.code || "—",
    cohortName: cohort?.name || "—",
    cohortCapacity: cohort?.capacity || 0,
    cohortStatus: cohort?.status || "",
    programName: program?.name || "—",
    programCode: program?.code || "",
    academicYearCode: year?.code || "—",
    branchName: branch?.name || "—",
    instructorName: instructor?.name || "Belum ditugaskan",
    instructorEmail: instructor?.email || "",
    cohortStudentCount,
  };
}

export function listClasses({ status = "", cohortId = "", instructorId = "" } = {}) {
  const db = getDb();
  return (db.classes || [])
    .filter((item) => !status || item.status === status)
    .filter((item) => !cohortId || item.cohortId === cohortId)
    .filter((item) => !instructorId || item.instructorId === instructorId)
    .map((item) => decorate(db, item))
    .sort((a, b) => {
      const start = String(b.startDate || "").localeCompare(String(a.startDate || ""));
      return start || a.code.localeCompare(b.code);
    });
}

export function getClass(id) {
  const db = getDb();
  const item = (db.classes || []).find((entry) => entry.id === id);
  return item ? decorate(db, item) : null;
}

/**
 * Instructor candidates are a domain query (users who hold the Instruktur
 * role), not an authorization check. Access control stays permission-based.
 */
export function listInstructorCandidates() {
  const db = getDb();
  const instructorRoleIds = new Set(
    db.roles
      .filter((role) => role.key === "instruktur")
      .map((role) => role.id)
  );

  return db.users
    .filter(
      (user) =>
        user.status === "active" &&
        user.roleIds.some((roleId) => instructorRoleIds.has(roleId))
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}

function normalize(payload) {
  return {
    code: String(payload.code || "").trim().toUpperCase(),
    name: String(payload.name || "").trim(),
    cohortId: payload.cohortId || "",
    instructorId: payload.instructorId || "",
    room: String(payload.room || "").trim(),
    capacity: Math.max(0, Math.round(Number(payload.capacity) || 0)),
    shift: SHIFT_VALUES.includes(payload.shift) ? payload.shift : "morning",
    startDate: payload.startDate || "",
    endDate: payload.endDate || "",
    status: STATUS_VALUES.includes(payload.status) ? payload.status : "planned",
    notes: String(payload.notes || "").trim(),
  };
}

function assertInstructor(db, instructorId) {
  const instructor = db.users.find((user) => user.id === instructorId);
  if (!instructor) throw new Error("Instruktur wajib dipilih.");
  if (instructor.status !== "active") {
    throw new Error("Instruktur yang dipilih sedang tidak aktif.");
  }

  const instructorRoleIds = new Set(
    db.roles
      .filter((role) => role.key === "instruktur")
      .map((role) => role.id)
  );
  if (!instructor.roleIds.some((roleId) => instructorRoleIds.has(roleId))) {
    throw new Error("Pengguna yang dipilih bukan instruktur.");
  }
}

function assertValid(data, db, ignoreId = null) {
  if (data.code.length < 3) throw new Error("Kode kelas minimal 3 karakter.");
  if (data.name.length < 3) throw new Error("Nama kelas minimal 3 karakter.");

  const cohort = (db.cohorts || []).find((item) => item.id === data.cohortId);
  if (!cohort) throw new Error("Angkatan wajib dipilih.");
  if (cohort.status === "cancelled") {
    throw new Error("Angkatan yang dibatalkan tidak dapat memiliki kelas.");
  }

  assertInstructor(db, data.instructorId);

  if (data.room.length < 2) throw new Error("Ruang kelas minimal 2 karakter.");
  if (data.capacity < 1) throw new Error("Kapasitas kelas minimal 1 siswa.");
  if (cohort.capacity && data.capacity > cohort.capacity) {
    throw new Error(
      `Kapasitas kelas tidak boleh melebihi kapasitas angkatan (${cohort.capacity} siswa).`
    );
  }
  if (!isDateRangeValid(data.startDate, data.endDate)) {
    throw new Error("Tanggal selesai harus setelah tanggal mulai.");
  }
  if (
    (db.classes || []).some(
      (item) => item.code === data.code && item.id !== ignoreId
    )
  ) {
    throw new Error("Kode kelas sudah digunakan.");
  }
}

export function createClass(payload) {
  const db = getDb();
  const data = normalize(payload);
  assertValid(data, db);

  const item = {
    id: uid("class"),
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((database) => {
    database.classes = database.classes || [];
    database.classes.push(item);
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "class",
    entityId: item.id,
    message: `Menambahkan kelas ${item.name}.`,
  });

  return getClass(item.id);
}

export function updateClass(id, payload) {
  const db = getDb();
  const existing = (db.classes || []).find((item) => item.id === id);
  if (!existing) throw new Error("Kelas tidak ditemukan.");

  const data = normalize(payload);
  assertValid(data, db, id);

  updateDb((database) => {
    const target = (database.classes || []).find((item) => item.id === id);
    Object.assign(target, data, { updatedAt: nowIso() });
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "class",
    entityId: id,
    message: `Memperbarui kelas ${data.name}.`,
  });

  return getClass(id);
}

export function deleteClass(id, actorId) {
  const db = getDb();
  const item = (db.classes || []).find((entry) => entry.id === id);
  if (!item) throw new Error("Kelas tidak ditemukan.");

  const hasLearningActivity = ["schedules", "attendances", "assessments"].some(
    (collection) =>
      (db[collection] || []).some((entry) => entry.classId === id)
  );
  if (hasLearningActivity) {
    throw new Error(
      "Kelas yang sudah memiliki jadwal atau aktivitas belajar tidak dapat dihapus."
    );
  }

  updateDb((database) => {
    database.classes = (database.classes || []).filter(
      (entry) => entry.id !== id
    );
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "class",
    entityId: id,
    message: `Menghapus kelas ${item.name}.`,
  });

  return true;
}
