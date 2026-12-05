import { icon } from "../../../components/common/icons.js";
import {
  badge,
  button,
  escapeHtml,
  emptyState,
  iconButton,
  pageHeader,
} from "../../../components/common/ui.js";
import { field, formModal } from "../../../components/forms/form-controls.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import { listAcademicYears } from "../../../../services/academic/academic-year-service.js";

const STATUS_META = {
  active: { label: "Aktif", variant: "success" },
  draft: { label: "Draf", variant: "warning" },
  closed: { label: "Ditutup", variant: "neutral" },
};

function row(year, canManage, canDelete) {
  const status = STATUS_META[year.status] || STATUS_META.draft;
  return `<tr data-row>
    <td><span class="code-pill">${escapeHtml(year.code)}</span></td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "calendar",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(year.name)}</strong><small>${
    year.isCurrent ? "Periode berjalan" : "Arsip periode"
  }</small></div>
      </div>
    </td>
    <td>${formatDate(year.startDate)} — ${formatDate(year.endDate)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${year.isCurrent ? badge("Aktif", "brand") : "—"}</td>
    <td><div class="table-actions">
      ${
        canManage && !year.isCurrent
          ? iconButton({
              iconName: "check",
              label: `Aktifkan ${year.name}`,
              size: "sm",
              attrs: `data-action="set-current" data-entity="academic-year" data-id="${year.id}"`,
            })
          : ""
      }
      ${
        canManage
          ? iconButton({
              iconName: "edit",
              label: `Edit ${year.name}`,
              size: "sm",
              attrs: `data-action="edit" data-entity="academic-year" data-id="${year.id}"`,
            })
          : ""
      }
      ${
        canDelete && !year.isCurrent
          ? iconButton({
              iconName: "trash",
              label: `Hapus ${year.name}`,
              variant: "ghost",
              size: "sm",
              attrs: `data-action="delete" data-entity="academic-year" data-id="${year.id}"`,
            })
          : ""
      }
    </div></td>
  </tr>`;
}

export function renderAcademicYearsPage({ user }) {
  const years = listAcademicYears();
  const canManage = hasPermission(user, "academic-years.manage");
  const current = years.find((year) => year.isCurrent);

  const fields = [
    field({ name: "code", label: "Kode", required: true, placeholder: "2025/2026" }),
    field({ name: "name", label: "Nama Tahun Akademik", required: true, placeholder: "Tahun Akademik 2025/2026" }),
    field({ name: "startDate", label: "Tanggal Mulai", type: "date", required: true }),
    field({ name: "endDate", label: "Tanggal Selesai", type: "date", required: true }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: [
        { value: "draft", label: "Draf" },
        { value: "active", label: "Aktif" },
        { value: "closed", label: "Ditutup" },
      ],
    }),
  ];

  return `${pageHeader({
    eyebrow: "Akademik / Tahun Akademik",
    title: "Tahun Akademik",
    description: current
      ? `Periode aktif saat ini: ${current.code} (${formatDate(
          current.startDate
        )} — ${formatDate(current.endDate)}).`
      : "Belum ada tahun akademik yang aktif.",
    actions: canManage
      ? button({
          label: "Tambah Tahun Akademik",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="academic-year"',
        })
      : "",
  })}
  <section class="card card--flush">
    <div class="table-toolbar">
      <div class="table-toolbar__group">
        <div class="input-group" style="width:min(260px,100%)">
          <span class="input-group__icon">${icon("search", { size: 16 })}</span>
          <input class="input" type="search" placeholder="Cari tahun akademik..." aria-label="Cari tahun akademik" data-table-filter />
        </div>
      </div>
      <div class="table-toolbar__group">${badge(`${years.length} periode`, "neutral")}</div>
    </div>
    ${
      years.length
        ? `<div class="table-wrap"><table class="data-table" id="academic-years-table">
          <thead><tr>
            <th scope="col">Kode</th>
            <th scope="col">Tahun Akademik</th>
            <th scope="col">Periode</th>
            <th scope="col">Status</th>
            <th scope="col">Berjalan</th>
            <th scope="col">Aksi</th>
          </tr></thead>
          <tbody>${years
            .map((year) => row(year, canManage, canManage))
            .join("")}</tbody>
        </table></div>`
        : emptyState({
            iconName: "calendar",
            title: "Belum ada tahun akademik",
            message: "Tambahkan periode tahun akademik untuk memulai.",
          })
    }
  </section>
  ${formModal({
    id: "academic-year-modal",
    form: "academic-year",
    title: "Tambah Tahun Akademik",
    description: "Hanya satu tahun akademik yang dapat berstatus berjalan.",
    fields,
    submitLabel: "Simpan Tahun Akademik",
  })}`;
}
