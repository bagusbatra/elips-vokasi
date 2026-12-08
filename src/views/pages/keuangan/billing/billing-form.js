import { field, formModal } from "../../../components/forms/form-controls.js";

export function billingFields({ students = [] } = {}) {
  return [
    field({
      name: "studentId",
      label: "Siswa",
      type: "select",
      required: true,
      options: [
        { value: "", label: "Pilih siswa" },
        ...students.map((student) => ({
          value: student.id,
          label: `${student.code} — ${student.name}`,
        })),
      ],
    }),
    field({
      name: "description",
      label: "Deskripsi Tagihan",
      required: true,
      placeholder: "Contoh: Biaya pendidikan cicilan 1",
      colSpan: "full",
    }),
    field({
      name: "amount",
      label: "Nominal Tagihan (Rp)",
      type: "number",
      min: 1,
      step: 1000,
      required: true,
      placeholder: "5000000",
    }),
    field({
      name: "paidAmount",
      label: "Sudah Dibayar (Rp)",
      type: "number",
      min: 0,
      step: 1000,
      placeholder: "0",
      hint: "Isi jika ada pembayaran awal saat tagihan dibuat.",
    }),
    field({
      name: "dueDate",
      label: "Jatuh Tempo",
      type: "date",
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder: "Catatan internal tagihan (opsional).",
    }),
  ];
}

export function billingModal({ students = [] } = {}) {
  return formModal({
    id: "billing-modal",
    form: "billing",
    title: "Buat Tagihan",
    description:
      "Buat tagihan untuk siswa aktif. Status akan menyesuaikan nominal yang sudah dibayar.",
    fields: billingFields({ students }),
    submitLabel: "Simpan Tagihan",
  });
}

export function billingPaymentModal() {
  return formModal({
    id: "billing-payment-modal",
    form: "billing-payment",
    title: "Catat Pembayaran",
    description: "Masukkan nominal pembayaran untuk tagihan ini.",
    fields: [
      field({
        name: "paymentAmount",
        label: "Nominal Pembayaran (Rp)",
        type: "number",
        min: 1,
        step: 1000,
        required: true,
        placeholder: "1000000",
      }),
    ],
    submitLabel: "Catat Pembayaran",
    hiddenValues: { mode: "payment" },
  });
}
