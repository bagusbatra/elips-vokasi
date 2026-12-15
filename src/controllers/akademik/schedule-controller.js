import {
  createSchedule,
  deleteSchedule,
  getSchedule,
  updateSchedule,
} from "../../services/academic/schedule-service.js";

export const scheduleController = {
  form: "schedule",
  singular: "Jadwal",
  getEntity: getSchedule,
  editTitle: (entity) => `Edit Jadwal — ${entity.classCode} (${entity.dayLabel})`,

  submit(formData, id, ctx) {
    const payload = {
      classId: formData.get("classId"),
      dayOfWeek: formData.get("dayOfWeek"),
      startTime: formData.get("startTime"),
      endTime: formData.get("endTime"),
      instructorId: formData.get("instructorId"),
      room: formData.get("room"),
      status: formData.get("status"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateSchedule(id, payload);
      return { ok: true, message: "Jadwal berhasil diperbarui." };
    }

    createSchedule(payload);
    return { ok: true, message: "Jadwal baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteSchedule(id, ctx.user.id);
      return { message: "Jadwal berhasil dihapus." };
    },
  },
};
