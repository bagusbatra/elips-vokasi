import {
  getStudent,
  updateStudent,
} from "../../services/academic/student-service.js";

export const studentController = {
  form: "student",
  singular: "Siswa",
  getEntity: getStudent,
  editTitle: (entity) => `Edit Data Siswa — ${entity.name}`,

  submit(formData, id, ctx) {
    if (!id) {
      throw new Error("Data siswa dibuat otomatis dari proses admission.");
    }

    updateStudent(id, {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      status: formData.get("status"),
      actorId: ctx.user.id,
    });

    return { ok: true, message: "Data siswa berhasil diperbarui." };
  },
};
