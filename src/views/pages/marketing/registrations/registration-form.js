import { field, formModal } from "../../../components/forms/form-controls.js";

export function registrationFields({
  leads = [],
  branches = [],
  programs = [],
  academicYears = [],
  currentYearId = "",
} = {}) {
  return [
    field({
      name: "leadId",
      label: "Sumber Lead",
      type: "select",
      options: [
        { value: "", label: "Pendaftaran langsung (tanpa lead)" },
        ...leads.map((lead) => ({
          value: lead.id,
          label: `${lead.name} — ${lead.phone}`,
        })),
      ],
      hint: "Pilih lead untuk menautkan pendaftaran dengan pipeline marketing.",
    }),
    field({
      name: "name",
      label: "Nama Pendaftar",
      required: true,
      placeholder: "Nama lengkap calon siswa",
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
      name: "branchId",
      label: "Cabang",
      type: "select",
      required: true,
      options: [
        { value: "", label: "Pilih cabang" },
        ...branches.map((branch) => ({
          value: branch.id,
          label: branch.name,
        })),
      ],
    }),
    field({
      name: "programId",
      label: "Program Studi",
      type: "select",
      required: true,
      options: [
        { value: "", label: "Pilih program" },
        ...programs.map((program) => ({
          value: program.id,
          label: `${program.name} — ${program.branchName}`,
        })),
      ],
    }),
    field({
      name: "academicYearId",
      label: "Tahun Akademik",
      type: "select",
      required: true,
      value: currentYearId,
      options: [
        { value: "", label: "Pilih tahun akademik" },
        ...academicYears.map((year) => ({
          value: year.id,
          label: `${year.code}${year.isCurrent ? " (aktif)" : ""}`,
        })),
      ],
    }),
    field({
      name: "submittedAt",
      label: "Tanggal Pendaftaran",
      type: "date",
      hint: "Kosongkan untuk memakai tanggal hari ini.",
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder:
        "Kelengkapan berkas, kebutuhan khusus, atau informasi penting pendaftar.",
    }),
  ];
}

export function registrationModal({
  leads = [],
  branches = [],
  programs = [],
  academicYears = [],
  currentYearId = "",
} = {}) {
  return formModal({
    id: "registration-modal",
    form: "registration",
    title: "Pendaftaran Baru",
    description:
      "Catat pendaftaran calon siswa, lalu lanjutkan proses verifikasi dan penerimaan.",
    fields: registrationFields({
      leads,
      branches,
      programs,
      academicYears,
      currentYearId,
    }),
    submitLabel: "Simpan Pendaftaran",
  });
}

export function registrationRejectModal() {
  return formModal({
    id: "registration-reject-modal",
    form: "registration-reject",
    title: "Tolak Pendaftaran",
    description:
      "Pendaftaran akan ditandai ditolak dan lead terkait tidak dilanjutkan.",
    fields: [
      field({
        name: "rejectionReason",
        label: "Alasan Penolakan",
        type: "textarea",
        required: true,
        colSpan: "full",
        placeholder:
          "Contoh: berkas tidak lengkap, memilih program lain, atau tidak memenuhi syarat.",
      }),
    ],
    submitLabel: "Tolak Pendaftaran",
    hiddenValues: { mode: "reject" },
  });
}
