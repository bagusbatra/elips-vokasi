import { icon } from "../../../components/common/icons.js";
import {
  alert,
  avatar,
  badge,
  button,
  emptyState,
  escapeHtml,
  iconButton,
  pageHeader,
  statCard,
} from "../../../components/common/ui.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  REGISTRATION_STATUSES,
  listRegistrations,
} from "../../../../services/marketing/registration-service.js";
import { listLeads } from "../../../../services/marketing/lead-service.js";
import { listBranches } from "../../../../services/organization/branch-service.js";
import { listPrograms } from "../../../../services/academic/program-service.js";
import { listAcademicYears } from "../../../../services/academic/academic-year-service.js";
import {
  registrationModal,
  registrationRejectModal,
} from "./registration-form.js";

const STATUS_META = Object.fromEntries(
  REGISTRATION_STATUSES.map((status) => [status.value, status])
);

const ACTIONABLE_STATUSES = ["submitted", "verified", "accepted"];

function rowActions(registration, canManage) {
  if (!canManage) return `<span class="text-faint">—</span>`;

  const buttons = [];

  if (registration.status === "submitted") {
    buttons.push(
      iconButton({
        iconName: "shield",
        label: `Verifikasi pendaftaran ${registration.name}`,
        size: "sm",
        attrs: `data-action="verify" data-entity="registration" data-id="${registration.id}"`,
      })
    );
  }

  if (registration.status === "verified") {
    buttons.push(
      iconButton({
        iconName: "check-circle",
        label: `Terima pendaftaran ${registration.name}`,
        size: "sm",
        attrs: `data-action="accept" data-entity="registration" data-id="${registration.id}"`,
      })
    );
  }

  if (registration.status === "accepted") {
    buttons.push(
      iconButton({
        iconName: "graduation",
        label: `Jadikan ${registration.name} siswa aktif`,
        size: "sm",
        attrs: `data-action="enroll" data-entity="registration" data-id="${registration.id}"`,
      })
    );
  }

  if (ACTIONABLE_STATUSES.includes(registration.status)) {
    buttons.push(
      iconButton({
        iconName: "x",
        label: `Tolak pendaftaran ${registration.name}`,
        variant: "ghost",
        size: "sm",
        attrs: `data-action="reject" data-entity="registration" data-id="${registration.id}"`,
      }),
      iconButton({
        iconName: "edit",
        label: `Edit pendaftaran ${registration.name}`,
        size: "sm",
        attrs: `data-action="edit" data-entity="registration" data-id="${registration.id}"`,
      })
    );
  }

  if (registration.status !== "enrolled") {
    buttons.push(
      iconButton({
        iconName: "trash",
        label: `Hapus pendaftaran ${registration.name}`,
        variant: "ghost",
        size: "sm",
        attrs: `data-action="delete" data-entity="registration" data-id="${
          registration.id
        }" data-label="pendaftaran ${escapeHtml(registration.name)}"`,
      })
    );
  }

  return buttons.length
    ? `<div class="table-actions">${buttons.join("")}</div>`
    : `<span class="text-faint">—</span>`;
}

function row(registration, canManage) {
  const status = STATUS_META[registration.status] || STATUS_META.submitted;

  return `<tr data-row data-status="${escapeHtml(registration.status)}">
    <td>
      <div class="table-user">
        ${avatar(registration.name, "sm")}
        <div>
          <strong>${escapeHtml(registration.name)}</strong>
          <small>${escapeHtml(registration.phone)}${
            registration.email ? ` · ${escapeHtml(registration.email)}` : ""
          }</small>
          <small class="text-faint" style="display:block">${escapeHtml(
            registration.code
          )}${
            registration.leadName
              ? ` · lead ${escapeHtml(registration.leadName)}`
              : " · pendaftaran langsung"
          }</small>
        </div>
      </div>
    </td>
    <td>${escapeHtml(registration.programName)}</td>
    <td>${escapeHtml(registration.branchName)}</td>
    <td>${escapeHtml(registration.academicYearCode)}</td>
    <td>${badge(status.label, status.variant, true)}
      ${
        registration.status === "enrolled" && registration.studentCode
          ? `<small class="text-faint" style="display:block;margin-top:4px">${escapeHtml(
              registration.studentCode
            )}</small>`
          : ""
      }
      ${
        registration.status === "rejected" && registration.rejectionReason
          ? `<span class="cell-note" style="display:block;margin-top:4px">${escapeHtml(
              registration.rejectionReason
            )}</span>`
          : ""
      }
    </td>
    <td>${formatDate(registration.submittedAt)}</td>
    <td>${rowActions(registration, canManage)}</td>
  </tr>`;
}

export function renderRegistrationsPage({ user }) {
  const registrations = listRegistrations();
  const leads = listLeads();
  const branches = listBranches();
  const programs = listPrograms();
  const academicYears = listAcademicYears();
  const currentYear = academicYears.find((year) => year.isCurrent);
  const canManage = hasPermission(user, "registrations.manage");

  const submittedCount = registrations.filter(
    (registration) => registration.status === "submitted"
  ).length;
  const verifiedCount = registrations.filter(
    (registration) => registration.status === "verified"
  ).length;
  const acceptedCount = registrations.filter(
    (registration) => registration.status === "accepted"
  ).length;
  const enrolledCount = registrations.filter(
    (registration) => registration.status === "enrolled"
  ).length;

  return `${pageHeader({
    eyebrow: "Marketing / Pendaftaran",
    title: "Pendaftaran & Admission",
    description: `${registrations.length} pendaftaran tercatat, ${submittedCount} menunggu verifikasi. Proses calon siswa dari berkas masuk sampai menjadi siswa aktif.`,
    actions: canManage
      ? button({
          label: "Pendaftaran Baru",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="registration"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Pendaftar",
        value: registrations.length,
        iconName: "file-text",
        helper: `${enrolledCount} sudah menjadi siswa`,
      })}
      ${statCard({
        label: "Menunggu Verifikasi",
        value: submittedCount,
        iconName: "clock",
        helper: "Berkas perlu diperiksa",
      })}
      ${statCard({
        label: "Dalam Proses",
        value: verifiedCount + acceptedCount,
        iconName: "shield",
        helper: `${verifiedCount} terverifikasi · ${acceptedCount} diterima`,
      })}
      ${statCard({
        label: "Siswa Baru",
        value: enrolledCount,
        iconName: "graduation",
        helper: "Pendaftar terkonversi",
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Alur admission",
      message:
        "Verifikasi berkas → terima pendaftar → jadikan siswa aktif. Data siswa otomatis dibuat saat konversi.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(280px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari nama, telepon, kode, program..." aria-label="Cari pendaftaran" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status pendaftaran" data-table-status-filter style="width:auto;min-width:190px">
            <option value="">Semua status</option>
            ${REGISTRATION_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${registrations.length} pendaftaran`,
          "neutral"
        )}</div>
      </div>
      ${
        registrations.length
          ? `<div class="table-wrap"><table class="data-table" id="registrations-table">
            <thead><tr>
              <th scope="col">Pendaftar</th>
              <th scope="col">Program</th>
              <th scope="col">Cabang</th>
              <th scope="col">Tahun</th>
              <th scope="col">Status</th>
              <th scope="col">Tanggal Daftar</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${registrations
              .map((registration) => row(registration, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "file-text",
              title: "Belum ada pendaftaran",
              message:
                "Buat pendaftaran baru dari lead marketing atau catat pendaftaran langsung.",
            })
      }
    </section>
  </div>
  ${registrationModal({
    leads,
    branches,
    programs,
    academicYears,
    currentYearId: currentYear?.id || "",
  })}
  ${registrationRejectModal()}`;
}
