import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { isPositiveNumber } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

function decorate(db, program) {
  const branch = db.branches.find((item) => item.id === program.branchId);
  return { ...program, branchName: branch?.name || "—" };
}

export function listPrograms() {
  const db = getDb();
  return db.programs
    .map((program) => decorate(db, program))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getProgram(id) {
  const db = getDb();
  const program = db.programs.find((item) => item.id === id);
  return program ? decorate(db, program) : null;
}

function normalize(payload) {
  return {
    code: String(payload.code || "").trim().toUpperCase(),
    name: String(payload.name || "").trim(),
    level: String(payload.level || "").trim(),
    durationMonths: Number(payload.durationMonths) || 0,
    branchId: payload.branchId || "",
    tuition: Number(payload.tuition) || 0,
    status: payload.status === "inactive" ? "inactive" : "active",
    description: String(payload.description || "").trim(),
  };
}

function assertValid(data) {
  if (data.name.length < 3) throw new Error("Nama program minimal 3 karakter.");
  if (!data.code) throw new Error("Kode program wajib diisi.");
  if (!data.branchId) throw new Error("Cabang wajib dipilih.");
  if (!isPositiveNumber(data.durationMonths)) {
    throw new Error("Durasi program harus lebih dari 0 bulan.");
  }
  if (!isPositiveNumber(data.tuition)) {
    throw new Error("Biaya program harus lebih dari 0.");
  }
}

export function createProgram(payload) {
  const data = normalize(payload);
  assertValid(data);

  const db = getDb();
  if (db.programs.some((program) => program.code === data.code)) {
    throw new Error("Kode program sudah digunakan.");
  }

  const program = { id: uid("program"), ...data, createdAt: nowIso() };
  updateDb((database) => database.programs.push(program));

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "program",
    entityId: program.id,
    message: `Menambahkan program ${program.name}.`,
  });

  return program;
}

export function updateProgram(id, payload) {
  const data = normalize(payload);
  assertValid(data);

  let updated = null;
  updateDb((db) => {
    const program = db.programs.find((item) => item.id === id);
    if (!program) throw new Error("Program tidak ditemukan.");
    if (db.programs.some((item) => item.code === data.code && item.id !== id)) {
      throw new Error("Kode program sudah digunakan.");
    }
    Object.assign(program, data);
    updated = program;
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "program",
    entityId: id,
    message: `Memperbarui program ${data.name}.`,
  });

  return updated;
}

export function deleteProgram(id, actorId) {
  const db = getDb();
  const program = db.programs.find((item) => item.id === id);
  if (!program) throw new Error("Program tidak ditemukan.");

  updateDb((database) => {
    database.programs = database.programs.filter((item) => item.id !== id);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "program",
    entityId: id,
    message: `Menghapus program ${program.name}.`,
  });

  return true;
}
