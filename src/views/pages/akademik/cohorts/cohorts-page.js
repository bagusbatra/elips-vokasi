import { icon } from "../../../components/common/icons.js";
import {
  alert,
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
  COHORT_STATUSES,
  listCohorts,
} from "../../../../services/academic/cohort-service.js";
import { listPrograms } from "../../../../services/academic/program-service.js";
import { listAcademicYears } from "../../../../services/academic/academic-year-service.js";
import { listBranches } from "../../../../services/organization/branch-service.js";

const STATUS_META = Object.fromEntries(
  COHORT_STATUSES.map((status) => [status.value, status])
);

function occupancy(cohort) {
  const capacity = Number(cohort.capacity) || 0;
  const count = Number(cohort.studentCount) || 0;
  const percent = capacity ? Math.min(100, Math.round((count / capacity) * 100)) : 0;
  return `<div class="cohort-occupancy">
    <div><strong>${count}</strong> / ${capacity} siswa</div>
    <div class="cohort-occupancy__track"><span style="width:${percent}%"></span></div>
    <small class="text-faint">${percent}% terisi · ${cohort.classCount || 0} kelas</small>
  </div>`;
}

function row(cohort, canManage) {
  const status = STATUS_META[cohort.status] || STATUS_META.planned;

  return `<tr data-row data-status="${escapeHtml(cohort.status)}">
    <td><span class="code-pill">${escapeHtml(cohort.code)}</span></td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "graduation",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(cohort.name)}</strong><small>${escapeHtml(
    cohort.notes || "Angkatan akademik"
  )}</small></div>
      </div>
    </td>
    <td>
      <div><strong>${escapeHtml(cohort.programName)}</strong><small class="text-faint" style="display:block">${escapeHtml(
    cohort.academicYearCode
  )} · ${escapeHtml(cohort.branchName)}</small></div>
    </td>
    <td>${formatDate(cohort.startDate)} — ${formatDate(cohort.endDate)}</td>
    <td>${occupancy(cohort)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${
      canManage
        ? `<div class="table-actions">
          ${iconButton({
            iconName: "edit",
            label: `Edit angkatan ${cohort.name}`,
            size: "sm",
            attrs: `data-action="edit" data-entity="cohort" data-id="${cohort.id}"`,
          })}
          ${iconButton({
            iconName: "trash",
            label: `Hapus angkatan ${cohort.name}`,
            variant: "ghost",
            size: "sm",
            attrs: `data-action="delete" data-entity="cohort" data-id="${cohort.id}" data-label="angkatan ${escapeHtml(cohort.name)}"`,
          })}
        </div>`
        : `<span class="text-faint">—</span>`
    }</td>
  </tr>`;
}

export function renderCohortsPage({ user }) {
  const cohorts = listCohorts();
  const programs = listPrograms();
  const academicYears = listAcademicYears();
  const branches = listBranches();
  const currentYear = academicYears.find((year) => year.isCurrent);
  const canManage = hasPermission(user, "cohorts.manage");

  const ongoing = cohorts.filter((cohort) => cohort.status === "ongoing").length;
  const recruiting = cohorts.filter((cohort) =>
    ["planned", "open"].includes(cohort.status)
  ).length;
  const capacity = cohorts
    .filter((cohort) => cohort.status !== "cancelled")
    .reduce((sum, cohort) => sum + cohort.capacity, 0);
  const students = cohorts.reduce((sum, cohort) => sum + cohort.studentCount, 0);

  const fields = [
    field({ name: "code", label: "Kode Angkatan", required: true, placeholder: "SE-25A" }),
    field({ name: "name", label: "Nama Angkatan", required: true, placeholder: "Software Engineering Angkatan 2025 A", colSpan: "full" }),
    field({
      name: "programId",
      label: "Program Studi",
      type: "select",
      required: true,
      options: programs.map((program) => ({
        value: program.id,
        label: `${program.code} — ${program.name}`,
      })),
    }),
    field({
      name: "branchId",
      label: "Cabang",
      type: "select",
      required: true,
      options: branches.map((branch) => ({ value: branch.id, label: branch.name })),
    }),
    field({
      name: "academicYearId",
      label: "Tahun Akademik",
      type: "select",
      required: true,
      options: academicYears.map((year) => ({
        value: year.id,
        label: `${year.code}${year.isCurrent ? " (aktif)" : ""}`,
      })),
    }),
    field({
      name: "capacity",
      label: "Kapasitas Siswa",
      type: "number",
      min: 1,
      required: true,
      placeholder: "30",
    }),
    field({ name: "startDate", label: "Tanggal Mulai", type: "date", required: true }),
    field({ name: "endDate", label: "Tanggal Selesai", type: "date", required: true }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: COHORT_STATUSES.map((status) => ({
        value: status.value,
        label: status.label,
      })),
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder: "Catatan internal angkatan (opsional).",
    }),
  ];

  return `${pageHeader({
    eyebrow: "Akademik / Angkatan",
    title: "Angkatan",
    description: `${cohorts.length} angkatan tercatat, ${ongoing} sedang berjalan. Kelompokkan siswa per program, tahun akademik, dan cabang sebelum membentuk kelas.`,
    actions: canManage
      ? button({
          label: "Tambah Angkatan",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="cohort"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Angkatan",
        value: cohorts.length,
        iconName: "graduation",
        helper: `${ongoing} sedang berjalan`,
      })}
      ${statCard({
        label: "Rekrutmen Aktif",
        value: recruiting,
        iconName: "clock",
        helper: "Direncanakan atau dibuka",
      })}
      ${statCard({
        label: "Kapasitas",
        value: capacity,
        iconName: "users",
        helper: `${students} siswa terisi`,
      })}
      ${statCard({
        label: "Periode Aktif",
        value: currentYear?.code || "—",
        iconName: "calendar",
        helper: currentYear?.name || "Belum ada periode aktif",
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Hubungan angkatan dan siswa",
      message:
        "Jumlah siswa dihitung dari siswa aktif dengan program, tahun akademik, dan cabang yang sama. Angkatan siap dipakai untuk pembentukan kelas pada tahap berikutnya.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(280px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari kode, angkatan, program..." aria-label="Cari angkatan" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status angkatan" data-table-status-filter style="width:auto;min-width:180px">
            <option value="">Semua status</option>
            ${COHORT_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${cohorts.length} angkatan`,
          "neutral"
        )}</div>
      </div>
      ${
        cohorts.length
          ? `<div class="table-wrap"><table class="data-table" id="cohorts-table">
            <thead><tr>
              <th scope="col">Kode</th>
              <th scope="col">Angkatan</th>
              <th scope="col">Program / Cabang</th>
              <th scope="col">Periode</th>
              <th scope="col">Keterisian</th>
              <th scope="col">Status</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${cohorts
              .map((cohort) => row(cohort, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "graduation",
              title: "Belum ada angkatan",
              message:
                "Tambahkan angkatan untuk mengelompokkan siswa sebelum membentuk kelas.",
            })
      }
    </section>
  </div>
  ${formModal({
    id: "cohort-modal",
    form: "cohort",
    title: "Tambah Angkatan",
    description:
      "Angkatan menghubungkan program, tahun akademik, dan cabang dalam satu kelompok siswa.",
    fields,
    submitLabel: "Simpan Angkatan",
  })}`;
}
