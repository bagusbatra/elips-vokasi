import { field, formModal } from "../../../components/forms/form-controls.js";
import { LEAD_STATUSES } from "../../../../services/marketing/lead-service.js";
import { FOLLOW_UP_CHANNELS } from "../../../../services/marketing/follow-up-service.js";

export function followUpFields({ leads = [] } = {}) {
  return [
    field({
      name: "leadId",
      label: "Lead",
      type: "select",
      required: true,
      options: [
        { value: "", label: "Pilih lead" },
        ...leads.map((lead) => ({
          value: lead.id,
          label: `${lead.name} — ${lead.phone}`,
        })),
      ],
    }),
    field({
      name: "contactedAt",
      label: "Tanggal Follow-up",
      type: "date",
      hint: "Kosongkan untuk memakai tanggal hari ini.",
    }),
    field({
      name: "channel",
      label: "Kanal",
      type: "select",
      options: FOLLOW_UP_CHANNELS.map((channel) => ({
        value: channel.value,
        label: channel.label,
      })),
    }),
    field({
      name: "statusAfter",
      label: "Status Lead Setelah Follow-up",
      type: "select",
      options: [
        { value: "", label: "Biarkan status saat ini" },
        ...LEAD_STATUSES.map((status) => ({
          value: status.value,
          label: status.label,
        })),
      ],
      hint: "Pilih status baru jika hasil follow-up mengubah tahap pipeline.",
    }),
    field({
      name: "nextFollowUpAt",
      label: "Follow-up Berikutnya",
      type: "date",
      hint: "Kosongkan jika tidak ada jadwal lanjutan.",
    }),
    field({
      name: "notes",
      label: "Hasil / Catatan",
      type: "textarea",
      required: true,
      colSpan: "full",
      placeholder:
        "Ringkas hasil percakapan, kebutuhan calon siswa, atau kesepakatan berikutnya.",
    }),
  ];
}

export function followUpModal({ leads = [] } = {}) {
  return formModal({
    id: "follow-up-modal",
    form: "follow-up",
    title: "Catat Follow-up",
    description:
      "Simpan riwayat komunikasi dan perbarui jadwal follow-up lead.",
    fields: followUpFields({ leads }),
    submitLabel: "Simpan Follow-up",
  });
}
