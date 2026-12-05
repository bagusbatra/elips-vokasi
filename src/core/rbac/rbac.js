import { getDb } from "../database/database.js";

/**
 * Expands a stored user into a hydrated shape with its branch, roles,
 * and flattened permission keys. Authorization checks always use
 * permissions, never role names.
 */
export function hydrateUser(user) {
  if (!user) return null;

  const db = getDb();
  const roles = db.roles.filter((role) => user.roleIds.includes(role.id));
  const permissions = [
    ...new Set(roles.flatMap((role) => role.permissionIds)),
  ];
  const branch = db.branches.find((item) => item.id === user.branchId) || null;

  return {
    ...user,
    roles: roles.map(({ id, key, name }) => ({ id, key, name })),
    permissions,
    branch,
  };
}

export function getPermissionsForRoles(roleIds) {
  const db = getDb();
  const roles = db.roles.filter((role) => roleIds.includes(role.id));
  return [...new Set(roles.flatMap((role) => role.permissionIds))];
}

export function hasPermission(user, permissionKey) {
  return Boolean(user?.permissions?.includes(permissionKey));
}

export function hasAnyPermission(user, permissionKeys = []) {
  if (!permissionKeys.length) return true;
  return permissionKeys.some((key) => hasPermission(user, key));
}

export function hasAllPermissions(user, permissionKeys = []) {
  return permissionKeys.every((key) => hasPermission(user, key));
}
