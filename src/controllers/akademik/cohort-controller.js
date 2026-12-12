import {
  createCohort,
  deleteCohort,
  getCohort,
  updateCohort,
} from "../../services/academic/cohort-service.js";

export const cohortController = {
  form: "cohort",
  singular: "Angkatan",
  getEntity: getCohort,
  editTitle: (entity) => `Edit Angkatan — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      code: formData.get("code"),
      name: formData.get("name"),
      programId: formData.get("programId"),
      academicYearId: formData.get("academicYearId"),
      branchId: formData.get("branchId"),
      capacity: formData.get("capacity"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate"),
      status: formData.get("status"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateCohort(id, payload);
      return { ok: true, message: "Angkatan berhasil diperbarui." };
    }

    createCohort(payload);
    return { ok: true, message: "Angkatan baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteCohort(id, ctx.user.id);
      return { message: "Angkatan berhasil dihapus." };
    },
  },
};
