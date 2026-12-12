import { field, formModal } from "../../../components/forms/form-controls.js";
import { STUDENT_STATUSES } from "../../../../services/academic/student-service.js";

export function studentModal() {
  return formModal({
    id: "student-modal",
    form: "student",
    title: "Edit Data Siswa",
    description:
      "Perbarui kontak dan status siswa. Data akademik mengikuti pendaftaran asal.",
    fields: [
      field({
        name: "name",
        label: "Nama Siswa",
        required: true,
        placeholder: "Nama lengkap",
      }),
      field({
        name: "phone",
        label: "Nomor WhatsApp",
        type: "tel",
        required: true,
        placeholder: "0812-3456-7890",
      }),
      field({
        name: "email",
        label: "Email",
        type: "email",
        placeholder: "nama@email.com",
      }),
      field({
        name: "status",
        label: "Status Siswa",
        type: "select",
        options: STUDENT_STATUSES.map((status) => ({
          value: status.value,
          label: status.label,
        })),
      }),
    ],
    submitLabel: "Simpan Perubahan",
  });
}
