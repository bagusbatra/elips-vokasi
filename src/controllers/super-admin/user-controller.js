import {
  createUser,
  deleteUser,
  getUser,
  toggleUserStatus,
  updateUser,
} from "../../services/user/user-service.js";

export const userController = {
  form: "user",
  singular: "Pengguna",
  getEntity: getUser,
  editTitle: (entity) => `Edit Pengguna — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      phone: formData.get("phone"),
      branchId: formData.get("branchId"),
      status: formData.get("status"),
      roleIds: formData.getAll("roleIds"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateUser(id, payload);
      return { ok: true, message: "Pengguna berhasil diperbarui." };
    }

    createUser(payload);
    return { ok: true, message: "Pengguna baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteUser(id, ctx.user.id);
      return { message: "Pengguna berhasil dihapus." };
    },
    toggle(id, ctx) {
      const status = toggleUserStatus(id, ctx.user.id);
      return {
        message:
          status === "active"
            ? "Pengguna berhasil diaktifkan."
            : "Pengguna berhasil dinonaktifkan.",
      };
    },
  },
};
