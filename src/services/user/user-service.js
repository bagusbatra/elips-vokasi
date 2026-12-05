import { getDb, updateDb } from "../../core/database/database.js";
import { hydrateUser } from "../../core/rbac/rbac.js";
import { hashPassword, normalizeEmail, nowIso, uid } from "../../utils/helpers.js";
import { isEmail, minLength } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

function decorate(db, user) {
  const roles = db.roles.filter((role) => user.roleIds.includes(role.id));
  const branch = db.branches.find((item) => item.id === user.branchId);
  return {
    ...user,
    roleNames: roles.map((role) => role.name),
    roles,
    branchName: branch?.name || "—",
  };
}

export function listUsers() {
  const db = getDb();
  return db.users
    .map((user) => decorate(db, user))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getUser(id) {
  const db = getDb();
  const user = db.users.find((item) => item.id === id);
  return user ? decorate(db, user) : null;
}

function isSuperAdmin(user) {
  const db = getDb();
  const role = db.roles.find((item) => user.roleIds.includes(item.id));
  return role?.key === "super_admin";
}

function countActiveSuperAdmins(db) {
  return db.users.filter((user) => {
    if (user.status !== "active") return false;
    const hasSuperAdmin = db.roles.some(
      (role) => role.key === "super_admin" && user.roleIds.includes(role.id)
    );
    return hasSuperAdmin;
  }).length;
}

function assertCanReduceSuperAdmin(db, targetUser) {
  if (!isSuperAdmin(targetUser)) return;
  if (countActiveSuperAdmins(db) > 1) return;
  throw new Error("Minimal harus ada satu Super Admin aktif di sistem.");
}

function normalizePayload(payload) {
  return {
    name: String(payload.name || "").trim(),
    email: normalizeEmail(payload.email),
    phone: String(payload.phone || "").trim(),
    branchId: payload.branchId || "",
    roleIds: Array.isArray(payload.roleIds) ? payload.roleIds : [payload.roleIds].filter(Boolean),
    status: payload.status === "inactive" ? "inactive" : "active",
  };
}

export function createUser(payload) {
  const data = normalizePayload(payload);

  if (data.name.length < 2) throw new Error("Nama minimal 2 karakter.");
  if (!isEmail(data.email)) throw new Error("Format email tidak valid.");
  if (!data.branchId) throw new Error("Cabang wajib dipilih.");
  if (!data.roleIds.length) throw new Error("Pilih minimal satu role.");
  if (!minLength(payload.password, 6)) {
    throw new Error("Password minimal 6 karakter.");
  }

  const db = getDb();
  if (db.users.some((user) => user.email === data.email)) {
    throw new Error("Email sudah terdaftar.");
  }

  const user = {
    id: uid("user"),
    ...data,
    passwordHash: hashPassword(payload.password),
    createdAt: nowIso(),
    lastActiveAt: null,
  };

  updateDb((database) => database.users.push(user));

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "user",
    entityId: user.id,
    message: `Menambahkan pengguna ${user.name}.`,
  });

  return hydrateUser(user);
}

export function updateUser(id, payload) {
  const data = normalizePayload(payload);

  if (data.name.length < 2) throw new Error("Nama minimal 2 karakter.");
  if (!isEmail(data.email)) throw new Error("Format email tidak valid.");
  if (!data.branchId) throw new Error("Cabang wajib dipilih.");
  if (!data.roleIds.length) throw new Error("Pilih minimal satu role.");
  if (payload.password && !minLength(payload.password, 6)) {
    throw new Error("Password minimal 6 karakter.");
  }

  let updated = null;

  updateDb((db) => {
    const user = db.users.find((item) => item.id === id);
    if (!user) throw new Error("Pengguna tidak ditemukan.");

    if (db.users.some((item) => item.email === data.email && item.id !== id)) {
      throw new Error("Email sudah digunakan pengguna lain.");
    }

    const willRemainSuperAdmin = data.roleIds.some((roleId) => {
      const role = db.roles.find((item) => item.id === roleId);
      return role?.key === "super_admin";
    });
    const willStayActive = data.status === "active";
    if (!willRemainSuperAdmin || !willStayActive) {
      assertCanReduceSuperAdmin(db, user);
    }

    Object.assign(user, data);
    if (payload.password) user.passwordHash = hashPassword(payload.password);
    updated = user;
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "user",
    entityId: id,
    message: `Memperbarui pengguna ${data.name}.`,
  });

  return hydrateUser(updated);
}

export function toggleUserStatus(id, actorId) {
  let nextStatus = null;
  let name = "";

  updateDb((db) => {
    const user = db.users.find((item) => item.id === id);
    if (!user) throw new Error("Pengguna tidak ditemukan.");
    if (user.id === actorId) {
      throw new Error("Anda tidak dapat menonaktifkan akun sendiri.");
    }

    if (user.status === "active") {
      assertCanReduceSuperAdmin(db, user);
      user.status = "inactive";
    } else {
      user.status = "active";
    }
    nextStatus = user.status;
    name = user.name;
  });

  logActivity({
    userId: actorId,
    action: nextStatus === "active" ? "activate" : "deactivate",
    entity: "user",
    entityId: id,
    message: `${nextStatus === "active" ? "Mengaktifkan" : "Menonaktifkan"} pengguna ${name}.`,
  });

  return nextStatus;
}

export function deleteUser(id, actorId) {
  if (id === actorId) {
    throw new Error("Anda tidak dapat menghapus akun sendiri.");
  }

  let name = "";

  updateDb((db) => {
    const index = db.users.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Pengguna tidak ditemukan.");
    assertCanReduceSuperAdmin(db, db.users[index]);
    name = db.users[index].name;
    db.users.splice(index, 1);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "user",
    entityId: id,
    message: `Menghapus pengguna ${name}.`,
  });

  return true;
}
