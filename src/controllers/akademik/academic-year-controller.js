import {
  createAcademicYear,
  deleteAcademicYear,
  getAcademicYear,
  setCurrentAcademicYear,
  updateAcademicYear,
} from "../../services/academic/academic-year-service.js";

export const academicYearController = {
  form: "academic-year",
  singular: "Tahun Akademik",
  getEntity: getAcademicYear,
  editTitle: (entity) => `Edit ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      code: formData.get("code"),
      name: formData.get("name"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate"),
      status: formData.get("status"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateAcademicYear(id, payload);
      return { ok: true, message: "Tahun akademik berhasil diperbarui." };
    }

    createAcademicYear(payload);
    return { ok: true, message: "Tahun akademik baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteAcademicYear(id, ctx.user.id);
      return { message: "Tahun akademik berhasil dihapus." };
    },
    "set-current"(id, ctx) {
      setCurrentAcademicYear(id, ctx.user.id);
      return { message: "Tahun akademik aktif berhasil diperbarui." };
    },
  },
};
