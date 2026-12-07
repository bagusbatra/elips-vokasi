import { icon } from "../../../components/common/icons.js";
import {
  avatar,
  badge,
  button,
  emptyState,
  escapeHtml,
  iconButton,
  pageHeader,
  statCard,
} from "../../../components/common/ui.js";
import { field, formModal } from "../../../components/forms/form-controls.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  listLeads,
} from "../../../../services/marketing/lead-service.js";
import { listBranches } from "../../../../services/organization/branch-service.js";
import { listPrograms } from "../../../../services/academic/program-service.js";
import { listAcademicYears } from "../../../../services/academic/academic-year-service.js";
import { listRegistrations } from "../../../../services/marketing/registration-service.js";
import { followUpModal } from "../follow-ups/follow-up-form.js";
import { registrationModal } from "../registrations/registration-form.js";

const STATUS_META = Object.fromEntries(
  LEAD_STATUSES.map((status) => [status.value, status])
);
const SOURCE_LABEL = Object.fromEntries(
  LEAD_SOURCES.map((source) => [source.value, source.label])
);

function row(lead, canManage, canRegister, registeredLeadIds) {
  const status = STATUS_META[lead.status] || STATUS_META.new;
  const showRegister =
    canRegister &&
    lead.status !== "enrolled" &&
    !registeredLeadIds.has(lead.id);

  return `<tr data-row data-status="${escapeHtml(lead.status)}">
    <td>
      <div class="table-user">
        ${avatar(lead.name, "sm")}
        <div>
          <strong>${escapeHtml(lead.name)}</strong>
          <small>${escapeHtml(lead.phone)}${
            lead.email ? ` · ${escapeHtml(lead.email)}` : ""
          }</small>
        </div>
      </div>
    </td>
    <td>${escapeHtml(lead.programName)}</td>
    <td>${escapeHtml(lead.branchName)}</td>
    <td><span class="code-pill">${escapeHtml(
      SOURCE_LABEL[lead.source] || "Lainnya"
    )}</span></td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>
      ${lead.nextFollowUpAt ? formatDate(lead.nextFollowUpAt) : "—"}
      ${
        lead.followUpCount
          ? `<small class="text-faint" style="display:block">${lead.followUpCount} riwayat</small>`
          : ""
      }
    </td>
    <td>
      <div class="table-actions">
        ${
          showRegister
            ? iconButton({
                iconName: "file-text",
                label: `Daftarkan ${lead.name}`,
                size: "sm",
                attrs: `data-action="register" data-entity="lead" data-id="${lead.id}"`,
              })
            : ""
        }
        ${
          canManage
            ? iconButton({
                iconName: "message",
                label: `Catat follow-up untuk ${lead.name}`,
                size: "sm",
                attrs: `data-action="follow-up" data-entity="lead" data-id="${lead.id}"`,
              })
            : ""
        }
        ${
          canManage
            ? iconButton({
                iconName: "edit",
                label: `Edit ${lead.name}`,
                size: "sm",
                attrs: `data-action="edit" data-entity="lead" data-id="${lead.id}"`,
              })
            : ""
        }
        ${
          canManage
            ? iconButton({
                iconName: "trash",
                label: `Hapus ${lead.name}`,
                variant: "ghost",
                size: "sm",
                attrs: `data-action="delete" data-entity="lead" data-id="${lead.id}"`,
              })
            : ""
        }
      </div>
    </td>
  </tr>`;
}

export function renderLeadsPage({ user }) {
  const leads = listLeads();
  const branches = listBranches();
  const programs = listPrograms();
  const academicYears = listAcademicYears();
  const currentYear = academicYears.find((year) => year.isCurrent);
  const canManage = hasPermission(user, "leads.manage");
  const canRegister =
    canManage && hasPermission(user, "registrations.manage");
  const registeredLeadIds = new Set(
    listRegistrations()
      .filter((registration) => registration.status !== "rejected")
      .map((registration) => registration.leadId)
      .filter(Boolean)
  );

  const newCount = leads.filter((lead) => lead.status === "new").length;
  const followUpCount = leads.filter((lead) =>
    ["contacted", "follow_up"].includes(lead.status)
  ).length;
  const registeredCount = leads.filter((lead) =>
    ["registered", "enrolled"].includes(lead.status)
  ).length;
  const activeCount = leads.filter(
    (lead) => !["enrolled", "lost"].includes(lead.status)
  ).length;

  const fields = [
    field({
      name: "name",
      label: "Nama Calon Siswa",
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
      label: "Program Diminati",
      type: "select",
      options: [
        { value: "", label: "Belum memilih program" },
        ...programs.map((program) => ({
          value: program.id,
          label: `${program.name} — ${program.branchName}`,
        })),
      ],
    }),
    field({
      name: "source",
      label: "Sumber Lead",
      type: "select",
      options: [
        { value: "", label: "Pilih sumber" },
        ...LEAD_SOURCES.map((source) => ({
          value: source.value,
          label: source.label,
        })),
      ],
    }),
    field({
      name: "status",
      label: "Status Pipeline",
      type: "select",
      options: [
        { value: "", label: "Pilih status" },
        ...LEAD_STATUSES.map((status) => ({
          value: status.value,
          label: status.label,
        })),
      ],
    }),
    field({
      name: "nextFollowUpAt",
      label: "Follow-up Berikutnya",
      type: "date",
      hint: "Kosongkan jika belum ada jadwal follow-up.",
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder: "Kebutuhan calon siswa, hasil percakapan, atau informasi penting lainnya.",
    }),
  ];

  return `${pageHeader({
    eyebrow: "Marketing / Lead",
    title: "Lead Management",
    description: `${leads.length} lead terdaftar, ${activeCount} masih aktif. Kelola calon siswa dari kontak awal sampai siap masuk proses pendaftaran.`,
    actions: canManage
      ? button({
          label: "Tambah Lead",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="lead"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Lead",
        value: leads.length,
        iconName: "users",
        helper: `${activeCount} masih aktif`,
      })}
      ${statCard({
        label: "Lead Baru",
        value: newCount,
        iconName: "sparkles",
        helper: "Belum dihubungi",
      })}
      ${statCard({
        label: "Perlu Follow-up",
        value: followUpCount,
        iconName: "message",
        helper: "Dihubungi atau follow-up",
      })}
      ${statCard({
        label: "Mendaftar",
        value: registeredCount,
        iconName: "check-circle",
        helper: "Mendaftar atau terkonversi",
      })}
    </section>

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(260px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari nama, telepon, program..." aria-label="Cari lead" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status lead" data-table-status-filter style="width:auto;min-width:170px">
            <option value="">Semua status</option>
            ${LEAD_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${leads.length} lead`,
          "neutral"
        )}</div>
      </div>
      ${
        leads.length
          ? `<div class="table-wrap"><table class="data-table" id="leads-table">
            <thead><tr>
              <th scope="col">Lead</th>
              <th scope="col">Program</th>
              <th scope="col">Cabang</th>
              <th scope="col">Sumber</th>
              <th scope="col">Status</th>
              <th scope="col">Follow-up</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${leads
              .map((lead) =>
                row(lead, canManage, canRegister, registeredLeadIds)
              )
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "users",
              title: "Belum ada lead",
              message:
                "Tambahkan calon siswa pertama untuk mulai membangun pipeline marketing.",
            })
      }
    </section>
  </div>
  ${formModal({
    id: "lead-modal",
    form: "lead",
    title: "Tambah Lead",
    description:
      "Simpan kontak calon siswa dan pantau posisinya di pipeline marketing.",
    fields,
    submitLabel: "Simpan Lead",
  })}
  ${followUpModal({ leads })}
  ${
    canRegister
      ? registrationModal({
          leads,
          branches,
          programs,
          academicYears,
          currentYearId: currentYear?.id || "",
        })
      : ""
  }`;
}
