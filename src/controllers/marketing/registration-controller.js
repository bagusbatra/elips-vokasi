import {
  acceptRegistration,
  createRegistration,
  deleteRegistration,
  enrollRegistration,
  getRegistration,
  rejectRegistration,
  updateRegistration,
  verifyRegistration,
} from "../../services/marketing/registration-service.js";

export const registrationController = {
  form: "registration",
  singular: "Pendaftaran",
  getEntity: getRegistration,
  editTitle: (entity) => `Edit Pendaftaran — ${entity.name}`,

  confirmations: {
    enroll: {
      title: "Jadikan siswa aktif?",
      message:
        "Pendaftar akan dicatat sebagai siswa aktif dan memperoleh nomor induk siswa.",
      confirmLabel: "Jadikan Siswa",
      variant: "primary",
    },
  },

  submit(formData, id, ctx) {
    if (formData.get("mode") === "reject") {
      rejectRegistration(
        id,
        formData.get("rejectionReason"),
        ctx.user.id
      );
      return { ok: true, message: "Pendaftaran berhasil ditolak." };
    }

    const payload = {
      leadId: formData.get("leadId"),
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      branchId: formData.get("branchId"),
      programId: formData.get("programId"),
      academicYearId: formData.get("academicYearId"),
      submittedAt: formData.get("submittedAt"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateRegistration(id, payload);
      return { ok: true, message: "Pendaftaran berhasil diperbarui." };
    }

    createRegistration(payload);
    return { ok: true, message: "Pendaftaran baru berhasil dibuat." };
  },

  actions: {
    verify(id, ctx) {
      verifyRegistration(id, ctx.user.id);
      return { message: "Pendaftaran berhasil diverifikasi." };
    },
    accept(id, ctx) {
      acceptRegistration(id, ctx.user.id);
      return { message: "Pendaftar berhasil diterima." };
    },
    enroll(id, ctx) {
      enrollRegistration(id, ctx.user.id);
      return { message: "Pendaftar berhasil menjadi siswa aktif." };
    },
    delete(id, ctx) {
      deleteRegistration(id, ctx.user.id);
      return { message: "Pendaftaran berhasil dihapus." };
    },
  },
};
