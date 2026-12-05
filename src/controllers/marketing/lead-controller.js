import {
  createLead,
  deleteLead,
  getLead,
  updateLead,
} from "../../services/marketing/lead-service.js";

export const leadController = {
  form: "lead",
  singular: "Lead",
  getEntity: getLead,
  editTitle: (entity) => `Edit Lead — ${entity.name}`,

  submit(formData, id, ctx) {
    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      branchId: formData.get("branchId"),
      programId: formData.get("programId"),
      source: formData.get("source"),
      status: formData.get("status"),
      nextFollowUpAt: formData.get("nextFollowUpAt"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateLead(id, payload);
      return { ok: true, message: "Lead berhasil diperbarui." };
    }

    createLead(payload);
    return { ok: true, message: "Lead baru berhasil ditambahkan." };
  },

  actions: {
    delete(id, ctx) {
      deleteLead(id, ctx.user.id);
      return { message: "Lead berhasil dihapus." };
    },
  },
};
