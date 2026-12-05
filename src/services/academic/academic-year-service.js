import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { isDateRangeValid } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

export function listAcademicYears() {
  return [...getDb().academicYears].sort((a, b) =>
    b.startDate.localeCompare(a.startDate)
  );
}

export function getAcademicYear(id) {
  return getDb().academicYears.find((item) => item.id === id) || null;
}

function normalize(payload) {
  return {
    code: String(payload.code || "").trim(),
    name: String(payload.name || "").trim(),
    startDate: payload.startDate || "",
    endDate: payload.endDate || "",
    status: ["active", "draft", "closed"].includes(payload.status)
      ? payload.status
      : "draft",
  };
}

function assertValid(data) {
  if (data.name.length < 3) throw new Error("Nama tahun akademik minimal 3 karakter.");
  if (!data.code) throw new Error("Kode tahun akademik wajib diisi.");
  if (!isDateRangeValid(data.startDate, data.endDate)) {
    throw new Error("Tanggal selesai harus setelah tanggal mulai.");
  }
}

export function createAcademicYear(payload) {
  const data = normalize(payload);
  assertValid(data);

  const db = getDb();
  if (db.academicYears.some((year) => year.code === data.code)) {
    throw new Error("Kode tahun akademik sudah digunakan.");
  }

  const year = {
    id: uid("ay"),
    ...data,
    isCurrent: false,
    createdAt: nowIso(),
  };

  updateDb((database) => database.academicYears.push(year));

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "academic-year",
    entityId: year.id,
    message: `Menambahkan tahun akademik ${year.name}.`,
  });

  return year;
}

export function updateAcademicYear(id, payload) {
  const data = normalize(payload);
  assertValid(data);

  let updated = null;
  updateDb((db) => {
    const year = db.academicYears.find((item) => item.id === id);
    if (!year) throw new Error("Tahun akademik tidak ditemukan.");
    if (db.academicYears.some((item) => item.code === data.code && item.id !== id)) {
      throw new Error("Kode tahun akademik sudah digunakan.");
    }
    if (year.isCurrent) {
      data.status = "active";
    }
    Object.assign(year, data);
    updated = year;
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "academic-year",
    entityId: id,
    message: `Memperbarui tahun akademik ${data.name}.`,
  });

  return updated;
}

export function setCurrentAcademicYear(id, actorId) {
  const db = getDb();
  const year = db.academicYears.find((item) => item.id === id);
  if (!year) throw new Error("Tahun akademik tidak ditemukan.");
  if (year.isCurrent) return true;

  updateDb((database) => {
    database.academicYears.forEach((item) => {
      item.isCurrent = item.id === id;
      if (item.id === id) item.status = "active";
    });
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "academic-year",
    entityId: id,
    message: `Menetapkan ${year.name} sebagai tahun akademik aktif.`,
  });

  return true;
}

export function deleteAcademicYear(id, actorId) {
  const db = getDb();
  const year = db.academicYears.find((item) => item.id === id);
  if (!year) throw new Error("Tahun akademik tidak ditemukan.");
  if (year.isCurrent) {
    throw new Error("Tidak dapat menghapus tahun akademik yang sedang aktif.");
  }

  updateDb((database) => {
    database.academicYears = database.academicYears.filter(
      (item) => item.id !== id
    );
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "academic-year",
    entityId: id,
    message: `Menghapus tahun akademik ${year.name}.`,
  });

  return true;
}
