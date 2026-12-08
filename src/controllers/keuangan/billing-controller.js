import {
  createBilling,
  deleteBilling,
  getBilling,
  recordPayment,
  updateBilling,
  voidBilling,
} from "../../services/keuangan/billing-service.js";

export const billingController = {
  form: "billing",
  singular: "Tagihan",
  createTitle: "Buat Tagihan",
  getEntity: getBilling,
  editTitle: (entity) => `Edit Tagihan — ${entity.code}`,

  confirmations: {
    void: {
      title: "Batalkan tagihan?",
      message: "Tagihan akan ditandai dibatalkan dan tidak dapat diubah lagi.",
      confirmLabel: "Batalkan Tagihan",
      variant: "danger",
    },
  },

  submit(formData, id, ctx) {
    if (formData.get("mode") === "payment") {
      recordPayment(id, formData.get("paymentAmount"), ctx.user.id);
      return { ok: true, message: "Pembayaran berhasil dicatat." };
    }

    const payload = {
      studentId: formData.get("studentId"),
      description: formData.get("description"),
      amount: formData.get("amount"),
      paidAmount: formData.get("paidAmount"),
      dueDate: formData.get("dueDate"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    };

    if (id) {
      updateBilling(id, payload);
      return { ok: true, message: "Tagihan berhasil diperbarui." };
    }

    createBilling(payload);
    return { ok: true, message: "Tagihan baru berhasil dibuat." };
  },

  actions: {
    void(id, ctx) {
      voidBilling(id, ctx.user.id);
      return { message: "Tagihan berhasil dibatalkan." };
    },
    delete(id, ctx) {
      deleteBilling(id, ctx.user.id);
      return { message: "Tagihan berhasil dihapus." };
    },
  },
};
