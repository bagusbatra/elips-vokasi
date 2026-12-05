import {
  createProgram,
  deleteProgram,
  getProgram,
  updateProgram,
} from "../../services/academic/program-service.js";

export const programController = {
  form: "program",
  singular: "Program",
  getEntity: getProgram,
  editTitle: (entity) => `Edit Program — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      code: formData.get("code"),
      name: formData.get("name"),
      level: formData.get("level"),
      branchId: formData.get("branchId"),
      durationMonths: formData.get("durationMonths"),
      tuition: formData.get("tuition"),
      status: formData.get("status"),
      description: formData.get("description"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateProgram(id, payload);
      return { ok: true, message: "Program berhasil diperbarui." };
    }

    createProgram(payload);
    return { ok: true, message: "Program baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteProgram(id, ctx.user.id);
      return { message: "Program berhasil dihapus." };
    },
  },
};
