import { getDb, updateDb } from "../../core/database/database.js";
import { PERMISSION_GROUPS } from "../../core/rbac/permission-catalog.js";
import { logActivity } from "../notification/activity-service.js";

export function listRoles() {
  const db = getDb();
  return db.roles.map((role) => ({
    ...role,
    permissionCount: role.permissionIds.length,
    userCount: db.users.filter((user) => user.roleIds.includes(role.id)).length,
    isLocked: role.key === "super_admin",
  }));
}

export function getRole(id) {
  return getDb().roles.find((role) => role.id === id) || null;
}

export function listPermissionGroups() {
  const db = getDb();
  return PERMISSION_GROUPS.map((group) => ({
    module: group.module,
    permissions: db.permissions.filter(
      (permission) => permission.module === group.module
    ),
  }));
}

export function updateRolePermissions(roleId, permissionKeys, actorId) {
  const db = getDb();
  const role = db.roles.find((item) => item.id === roleId);
  if (!role) throw new Error("Role tidak ditemukan.");
  if (role.key === "super_admin") {
    throw new Error("Super Admin selalu memiliki seluruh permission.");
  }

  const validKeys = new Set(db.permissions.map((permission) => permission.key));
  const nextKeys = [...new Set(permissionKeys)].filter((key) => validKeys.has(key));

  if (!nextKeys.length) {
    throw new Error("Role harus memiliki minimal satu permission.");
  }

  updateDb((database) => {
    const target = database.roles.find((item) => item.id === roleId);
    target.permissionIds = nextKeys;
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "role",
    entityId: roleId,
    message: `Memperbarui ${nextKeys.length} permission untuk role ${role.name}.`,
  });

  return true;
}
