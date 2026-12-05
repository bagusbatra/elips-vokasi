import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { logActivity } from "../notification/activity-service.js";

function decorate(db, branch) {
  return {
    ...branch,
    userCount: db.users.filter((user) => user.branchId === branch.id).length,
    programCount: db.programs.filter(
      (program) => program.branchId === branch.id
    ).length,
  };
}

export function listBranches() {
  const db = getDb();
  return db.branches
    .map((branch) => decorate(db, branch))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getBranch(id) {
  const db = getDb();
  const branch = db.branches.find((item) => item.id === id);
  return branch ? decorate(db, branch) : null;
}

function normalize(payload) {
  return {
    code: String(payload.code || "").trim().toUpperCase(),
    name: String(payload.name || "").trim(),
    city: String(payload.city || "").trim(),
    address: String(payload.address || "").trim(),
    phone: String(payload.phone || "").trim(),
    isActive: payload.isActive !== "false" && payload.isActive !== false,
  };
}

export function createBranch(payload) {
  const data = normalize(payload);
  if (data.name.length < 2) throw new Error("Nama cabang minimal 2 karakter.");
  if (!data.code) throw new Error("Kode cabang wajib diisi.");

  const db = getDb();
  if (db.branches.some((branch) => branch.code === data.code)) {
    throw new Error("Kode cabang sudah digunakan.");
  }

  const branch = {
    id: uid("branch"),
    ...data,
    createdAt: nowIso(),
  };

  updateDb((database) => database.branches.push(branch));

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "branch",
    entityId: branch.id,
    message: `Menambahkan cabang ${branch.name}.`,
  });

  return branch;
}

export function updateBranch(id, payload) {
  const data = normalize(payload);
  if (data.name.length < 2) throw new Error("Nama cabang minimal 2 karakter.");
  if (!data.code) throw new Error("Kode cabang wajib diisi.");

  let updated = null;

  updateDb((db) => {
    const branch = db.branches.find((item) => item.id === id);
    if (!branch) throw new Error("Cabang tidak ditemukan.");
    if (db.branches.some((item) => item.code === data.code && item.id !== id)) {
      throw new Error("Kode cabang sudah digunakan.");
    }
    Object.assign(branch, data);
    updated = branch;
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "branch",
    entityId: id,
    message: `Memperbarui cabang ${data.name}.`,
  });

  return updated;
}

export function deleteBranch(id, actorId) {
  const db = getDb();
  const branch = db.branches.find((item) => item.id === id);
  if (!branch) throw new Error("Cabang tidak ditemukan.");

  const usedByUsers = db.users.some((user) => user.branchId === id);
  const usedByPrograms = db.programs.some((program) => program.branchId === id);
  if (usedByUsers || usedByPrograms) {
    throw new Error(
      "Cabang masih dipakai pengguna atau program. Nonaktifkan saja cabang ini."
    );
  }

  updateDb((database) => {
    database.branches = database.branches.filter((item) => item.id !== id);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "branch",
    entityId: id,
    message: `Menghapus cabang ${branch.name}.`,
  });

  return true;
}
