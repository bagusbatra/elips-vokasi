import {
  createClass,
  deleteClass,
  getClass,
  updateClass,
} from "../../services/academic/class-service.js";

export const classController = {
  form: "class",
  singular: "Kelas",
  getEntity: getClass,
  editTitle: (entity) => `Edit Kelas — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      code: formData.get("code"),
      name: formData.get("name"),
      cohortId: formData.get("cohortId"),
      instructorId: formData.get("instructorId"),
      room: formData.get("room"),
      capacity: formData.get("capacity"),
      shift: formData.get("shift"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate"),
      status: formData.get("status"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateClass(id, payload);
      return { ok: true, message: "Kelas berhasil diperbarui." };
    }

    createClass(payload);
    return { ok: true, message: "Kelas baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteClass(id, ctx.user.id);
      return { message: "Kelas berhasil dihapus." };
    },
  },
};
