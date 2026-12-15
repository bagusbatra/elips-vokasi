import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { logActivity } from "../notification/activity-service.js";
import { listInstructorCandidates } from "./class-service.js";

export const SCHEDULE_STATUSES = [
  { value: "active", label: "Aktif", variant: "success" },
  { value: "planned", label: "Direncanakan", variant: "neutral" },
  { value: "inactive", label: "Nonaktif", variant: "warning" },
  { value: "cancelled", label: "Dibatalkan", variant: "danger" },
];

export const SCHEDULE_DAYS = [
  { value: 1, label: "Senin", short: "Sen" },
  { value: 2, label: "Selasa", short: "Sel" },
  { value: 3, label: "Rabu", short: "Rab" },
  { value: 4, label: "Kamis", short: "Kam" },
  { value: 5, label: "Jumat", short: "Jum" },
  { value: 6, label: "Sabtu", short: "Sab" },
  { value: 7, label: "Minggu", short: "Min" },
];

const STATUS_VALUES = SCHEDULE_STATUSES.map((status) => status.value);
const DAY_VALUES = SCHEDULE_DAYS.map((day) => day.value);

function minutes(time) {
  if (!/^\d{2}:\d{2}$/.test(time)) return null;
  const [hours, mins] = time.split(":").map(Number);
  if (hours > 23 || mins > 59) return null;
  return hours * 60 + mins;
}

function durationLabel(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (!hours) return `${mins} menit`;
  return `${hours} jam${mins ? ` ${mins} menit` : ""}`;
}

function resolveInstructorId(db, item) {
  if (item.instructorId) return item.instructorId;
  const linkedClass = (db.classes || []).find(
    (entry) => entry.id === item.classId
  );
  return linkedClass?.instructorId || "";
}

function decorate(db, item) {
  const linkedClass = (db.classes || []).find(
    (entry) => entry.id === item.classId
  );
  const cohort = (db.cohorts || []).find(
    (entry) => entry.id === linkedClass?.cohortId
  );
  const program = db.programs.find(
    (entry) => entry.id === cohort?.programId
  );
  const year = db.academicYears.find(
    (entry) => entry.id === cohort?.academicYearId
  );
  const branch = db.branches.find(
    (entry) => entry.id === cohort?.branchId
  );
  const instructorId = resolveInstructorId(db, item);
  const instructor = db.users.find((user) => user.id === instructorId);
  const day = SCHEDULE_DAYS.find((entry) => entry.value === item.dayOfWeek);
  const totalMinutes = Math.max(
    0,
    minutes(item.endTime) - minutes(item.startTime)
  );

  return {
    ...item,
    instructorId,
    dayLabel: day?.label || "—",
    dayShort: day?.short || "—",
    durationMinutes: totalMinutes,
    durationLabel: durationLabel(totalMinutes),
    room: item.room || linkedClass?.room || "—",
    classCode: linkedClass?.code || "—",
    className: linkedClass?.name || "—",
    classStatus: linkedClass?.status || "",
    cohortCode: cohort?.code || "—",
    programName: program?.name || "—",
    academicYearCode: year?.code || "—",
    branchName: branch?.name || "—",
    instructorName: instructor?.name || "Belum ditugaskan",
    instructorEmail: instructor?.email || "",
  };
}

export function listSchedules({ status = "", dayOfWeek = "", classId = "" } = {}) {
  const db = getDb();
  return (db.schedules || [])
    .filter((item) => !status || item.status === status)
    .filter((item) => !dayOfWeek || item.dayOfWeek === Number(dayOfWeek))
    .filter((item) => !classId || item.classId === classId)
    .map((item) => decorate(db, item))
    .sort((a, b) => {
      const day = a.dayOfWeek - b.dayOfWeek;
      return day || a.startTime.localeCompare(b.startTime);
    });
}

export function getSchedule(id) {
  const db = getDb();
  const item = (db.schedules || []).find((entry) => entry.id === id);
  return item ? decorate(db, item) : null;
}

export function listScheduleClassOptions() {
  const db = getDb();
  return (db.classes || [])
    .filter((item) => !["cancelled", "completed"].includes(item.status))
    .map((item) => decorateClassOption(db, item))
    .sort((a, b) => a.code.localeCompare(b.code));
}

function decorateClassOption(db, item) {
  const cohort = (db.cohorts || []).find((entry) => entry.id === item.cohortId);
  const program = db.programs.find((entry) => entry.id === cohort?.programId);
  return {
    ...item,
    cohortCode: cohort?.code || "—",
    programName: program?.name || "—",
  };
}

export function listScheduleInstructorOptions() {
  return listInstructorCandidates();
}

function normalize(payload) {
  const dayOfWeek = Number(payload.dayOfWeek);
  return {
    classId: payload.classId || "",
    dayOfWeek: DAY_VALUES.includes(dayOfWeek) ? dayOfWeek : 0,
    startTime: String(payload.startTime || "").trim(),
    endTime: String(payload.endTime || "").trim(),
    instructorId: payload.instructorId || "",
    room: String(payload.room || "").trim(),
    status: STATUS_VALUES.includes(payload.status) ? payload.status : "active",
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data, db, ignoreId = null) {
  const linkedClass = (db.classes || []).find(
    (item) => item.id === data.classId
  );
  if (!linkedClass) throw new Error("Kelas wajib dipilih.");
  if (["cancelled", "completed"].includes(linkedClass.status)) {
    throw new Error("Kelas yang sudah selesai atau dibatalkan tidak dapat dijadwalkan.");
  }
  if (!DAY_VALUES.includes(data.dayOfWeek)) {
    throw new Error("Hari pertemuan wajib dipilih.");
  }

  const start = minutes(data.startTime);
  const end = minutes(data.endTime);
  if (start === null || end === null) {
    throw new Error("Format jam harus HH:MM.");
  }
  if (start >= end) {
    throw new Error("Waktu selesai harus setelah waktu mulai.");
  }

  if (data.instructorId) {
    const instructor = db.users.find((user) => user.id === data.instructorId);
    if (!instructor || instructor.status !== "active") {
      throw new Error("Instruktur pengganti tidak aktif.");
    }
    const candidateIds = new Set(listInstructorCandidates().map((user) => user.id));
    if (!candidateIds.has(data.instructorId)) {
      throw new Error("Instruktur pengganti tidak valid.");
    }
  }

  const instructorId = data.instructorId || linkedClass.instructorId;
  const overlaps = (item) =>
    item.dayOfWeek === data.dayOfWeek &&
    minutes(item.startTime) < end &&
    start < minutes(item.endTime);
  const sameDay = (db.schedules || []).filter(
    (item) => item.id !== ignoreId && overlaps(item)
  );

  if (sameDay.some((item) => item.classId === data.classId)) {
    throw new Error("Jadwal kelas bertabrakan dengan jadwal lain pada hari yang sama.");
  }
  if (
    sameDay.some(
      (item) =>
        item.classId !== data.classId &&
        resolveInstructorId(db, item) === instructorId
    )
  ) {
    throw new Error("Instruktur sudah memiliki jadwal pada waktu tersebut.");
  }
}

export function createSchedule(payload) {
  const db = getDb();
  const data = normalize(payload);
  assertValid(data, db);

  const item = {
    id: uid("sched"),
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((database) => {
    database.schedules = database.schedules || [];
    database.schedules.push(item);
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "schedule",
    entityId: item.id,
    message: `Menambahkan jadwal kelas ${item.classId}.`,
  });

  return getSchedule(item.id);
}

export function updateSchedule(id, payload) {
  const db = getDb();
  const existing = (db.schedules || []).find((item) => item.id === id);
  if (!existing) throw new Error("Jadwal tidak ditemukan.");

  const data = normalize(payload);
  assertValid(data, db, id);

  updateDb((database) => {
    const target = (database.schedules || []).find((item) => item.id === id);
    Object.assign(target, data, { updatedAt: nowIso() });
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "schedule",
    entityId: id,
    message: "Memperbarui jadwal pembelajaran.",
  });

  return getSchedule(id);
}

export function deleteSchedule(id, actorId) {
  const db = getDb();
  const item = (db.schedules || []).find((entry) => entry.id === id);
  if (!item) throw new Error("Jadwal tidak ditemukan.");

  const hasAttendance = (db.attendances || []).some(
    (entry) => entry.scheduleId === id
  );
  if (hasAttendance) {
    throw new Error(
      "Jadwal yang sudah memiliki catatan presensi tidak dapat dihapus."
    );
  }

  updateDb((database) => {
    database.schedules = (database.schedules || []).filter(
      (entry) => entry.id !== id
    );
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "schedule",
    entityId: id,
    message: "Menghapus jadwal pembelajaran.",
  });

  return true;
}
