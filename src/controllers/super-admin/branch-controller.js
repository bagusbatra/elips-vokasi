import {
  createBranch,
  deleteBranch,
  getBranch,
  updateBranch,
} from "../../services/organization/branch-service.js";

export const branchController = {
  form: "branch",
  singular: "Cabang",
  getEntity: getBranch,
  editTitle: (entity) => `Edit Cabang — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      code: formData.get("code"),
      name: formData.get("name"),
      city: formData.get("city"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      isActive: formData.get("isActive"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateBranch(id, payload);
      return { ok: true, message: "Cabang berhasil diperbarui." };
    }

    createBranch(payload);
    return { ok: true, message: "Cabang baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteBranch(id, ctx.user.id);
      return { message: "Cabang berhasil dihapus." };
    },
    toggle(id, ctx) {
      const branch = getBranch(id);
      if (!branch) throw new Error("Cabang tidak ditemukan.");
      updateBranch(id, {
        code: branch.code,
        name: branch.name,
        city: branch.city,
        phone: branch.phone,
        address: branch.address,
        isActive: !branch.isActive,
        actorId: ctx.user.id,
      });
      return {
        message: branch.isActive
          ? "Cabang berhasil dinonaktifkan."
          : "Cabang berhasil diaktifkan.",
      };
    },
  },
};
