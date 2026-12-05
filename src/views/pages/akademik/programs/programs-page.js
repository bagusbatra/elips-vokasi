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
import { formatCurrency } from "../../../../utils/formatters/date.js";
import { listPrograms } from "../../../../services/academic/program-service.js";
import { listBranches } from "../../../../services/organization/branch-service.js";

function row(program, canUpdate, canDelete) {
  return `<tr data-row>
    <td><span class="code-pill">${escapeHtml(program.code)}</span></td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "book",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(program.name)}</strong><small>${escapeHtml(
    program.level || "Program vokasi"
  )}</small></div>
      </div>
    </td>
    <td>${escapeHtml(program.branchName)}</td>
    <td>${program.durationMonths} bulan</td>
    <td>${formatCurrency(program.tuition)}</td>
    <td>${badge(
      program.status === "active" ? "Aktif" : "Nonaktif",
      program.status === "active" ? "success" : "danger",
      true
    )}</td>
    <td><div class="table-actions">
      ${
        canUpdate
          ? iconButton({
              iconName: "edit",
              label: `Edit ${program.name}`,
              size: "sm",
              attrs: `data-action="edit" data-entity="program" data-id="${program.id}"`,
            })
          : ""
      }
      ${
        canDelete
          ? iconButton({
              iconName: "trash",
              label: `Hapus ${program.name}`,
              variant: "ghost",
              size: "sm",
              attrs: `data-action="delete" data-entity="program" data-id="${program.id}"`,
            })
          : ""
      }
    </div></td>
  </tr>`;
}

export function renderProgramsPage({ user }) {
  const programs = listPrograms();
  const branches = listBranches();
  const canCreate = hasPermission(user, "programs.create");
  const canUpdate = hasPermission(user, "programs.update");
  const canDelete = hasPermission(user, "programs.delete");

  const fields = [
    field({ name: "code", label: "Kode Program", required: true, placeholder: "SE-01" }),
    field({ name: "name", label: "Nama Program", required: true, placeholder: "Software Engineering" }),
    field({ name: "level", label: "Jenjang", placeholder: "Diploma Vokasi" }),
    field({
      name: "branchId",
      label: "Cabang",
      type: "select",
      required: true,
      options: branches.map((branch) => ({ value: branch.id, label: branch.name })),
    }),
    field({ name: "durationMonths", label: "Durasi (bulan)", type: "number", min: 1, required: true, value: "12" }),
    field({ name: "tuition", label: "Biaya Program (Rp)", type: "number", min: 0, step: 100000, required: true, placeholder: "12500000" }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: [
        { value: "active", label: "Aktif" },
        { value: "inactive", label: "Nonaktif" },
      ],
    }),
    field({ name: "description", label: "Deskripsi", type: "textarea", colSpan: "full", placeholder: "Ringkasan program" }),
  ];

  return `${pageHeader({
    eyebrow: "Akademik / Program Studi",
    title: "Program Studi",
    description: `${programs.length} program terdaftar. Biaya program dikelola bersama tim keuangan pada phase berikutnya.`,
    actions: canCreate
      ? button({
          label: "Tambah Program",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="program"',
        })
      : "",
  })}
  <section class="card card--flush">
    <div class="table-toolbar">
      <div class="table-toolbar__group">
        <div class="input-group" style="width:min(260px,100%)">
          <span class="input-group__icon">${icon("search", { size: 16 })}</span>
          <input class="input" type="search" placeholder="Cari program..." aria-label="Cari program" data-table-filter />
        </div>
      </div>
      <div class="table-toolbar__group">${badge(`${programs.length} program`, "brand")}</div>
    </div>
    ${
      programs.length
        ? `<div class="table-wrap"><table class="data-table" id="programs-table">
          <thead><tr>
            <th scope="col">Kode</th>
            <th scope="col">Program</th>
            <th scope="col">Cabang</th>
            <th scope="col">Durasi</th>
            <th scope="col">Biaya</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr></thead>
          <tbody>${programs
            .map((program) => row(program, canUpdate, canDelete))
            .join("")}</tbody>
        </table></div>`
        : emptyState({
            iconName: "book",
            title: "Belum ada program",
            message: "Tambahkan program studi pertama untuk mulai mengelola akademik.",
          })
    }
  </section>
  ${formModal({
    id: "program-modal",
    form: "program",
    title: "Tambah Program",
    description: "Program studi terhubung dengan cabang dan biaya pendidikan.",
    fields,
    submitLabel: "Simpan Program",
  })}`;
}
