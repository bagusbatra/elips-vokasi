import {
  getRole,
  updateRolePermissions,
} from "../../services/rbac/role-service.js";

export const roleController = {
  form: "role-permissions",
  singular: "Permission Role",
  getEntity: getRole,
  editTitle: (entity) => `Atur Permission — ${entity.name}`,

  submit(formData, id, ctx) {
    if (!id) throw new Error("Role tidak ditemukan.");
    updateRolePermissions(id, formData.getAll("permissionIds"), ctx.user.id);
    return { ok: true, message: "Permission role berhasil diperbarui." };
  },

  actions: {},
};
