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
import { listBranches } from "../../../../services/organization/branch-service.js";

function row(branch, canUpdate, canDelete) {
  return `<tr data-row>
    <td><span class="code-pill">${escapeHtml(branch.code)}</span></td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "building",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(branch.name)}</strong><small>${escapeHtml(
    branch.city
  )}</small></div>
      </div>
    </td>
    <td>${escapeHtml(branch.phone || "—")}</td>
    <td>${branch.userCount} pengguna</td>
    <td>${branch.programCount} program</td>
    <td>${badge(
      branch.isActive ? "Aktif" : "Nonaktif",
      branch.isActive ? "success" : "danger",
      true
    )}</td>
    <td><div class="table-actions">
      ${
        canUpdate
          ? iconButton({
              iconName: "edit",
              label: `Edit ${branch.name}`,
              size: "sm",
              attrs: `data-action="edit" data-entity="branch" data-id="${branch.id}"`,
            })
          : ""
      }
      ${
        canUpdate
          ? iconButton({
              iconName: branch.isActive ? "lock" : "check",
              label: branch.isActive ? "Nonaktifkan" : "Aktifkan",
              size: "sm",
              attrs: `data-action="toggle" data-entity="branch" data-id="${branch.id}"`,
            })
          : ""
      }
      ${
        canDelete
          ? iconButton({
              iconName: "trash",
              label: `Hapus ${branch.name}`,
              variant: "ghost",
              size: "sm",
              attrs: `data-action="delete" data-entity="branch" data-id="${branch.id}"`,
            })
          : ""
      }
    </div></td>
  </tr>`;
}

export function renderBranchesPage({ user }) {
  const branches = listBranches();
  const canCreate = hasPermission(user, "branches.create");
  const canUpdate = hasPermission(user, "branches.update");
  const canDelete = hasPermission(user, "branches.delete");
  const activeCount = branches.filter((branch) => branch.isActive).length;

  const fields = [
    field({ name: "code", label: "Kode Cabang", required: true, placeholder: "NT-JKT" }),
    field({ name: "name", label: "Nama Cabang", required: true, placeholder: "Cabang Pusat — Jakarta" }),
    field({ name: "city", label: "Kota", placeholder: "Jakarta" }),
    field({ name: "phone", label: "Telepon", type: "tel", placeholder: "021-xxxxxxx" }),
    field({ name: "address", label: "Alamat", type: "textarea", colSpan: "full", placeholder: "Alamat lengkap cabang" }),
    field({
      name: "isActive",
      label: "Status",
      type: "select",
      options: [
        { value: "true", label: "Aktif" },
        { value: "false", label: "Nonaktif" },
      ],
    }),
  ];

  return `${pageHeader({
    eyebrow: "Sistem / Cabang",
    title: "Manajemen Cabang",
    description: `${branches.length} cabang terdaftar, ${activeCount} aktif. Cabang menjadi batas data pengguna dan program.`,
    actions: canCreate
      ? button({
          label: "Tambah Cabang",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="branch"',
        })
      : "",
  })}
  <section class="card card--flush">
    <div class="table-toolbar">
      <div class="table-toolbar__group">
        <div class="input-group" style="width:min(260px,100%)">
          <span class="input-group__icon">${icon("search", { size: 16 })}</span>
          <input class="input" type="search" placeholder="Cari cabang..." aria-label="Cari cabang" data-table-filter />
        </div>
      </div>
      <div class="table-toolbar__group">${badge(`${activeCount} aktif`, "success", true)}</div>
    </div>
    ${
      branches.length
        ? `<div class="table-wrap"><table class="data-table" id="branches-table">
          <thead><tr>
            <th scope="col">Kode</th>
            <th scope="col">Cabang</th>
            <th scope="col">Telepon</th>
            <th scope="col">Pengguna</th>
            <th scope="col">Program</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr></thead>
          <tbody>${branches
            .map((branch) => row(branch, canUpdate, canDelete))
            .join("")}</tbody>
        </table></div>`
        : emptyState({
            iconName: "building",
            title: "Belum ada cabang",
            message: "Tambahkan cabang untuk memulai struktur multi-branch.",
          })
    }
  </section>
  ${formModal({
    id: "branch-modal",
    form: "branch",
    title: "Tambah Cabang",
    description: "Cabang membatasi data pengguna dan program.",
    fields,
    submitLabel: "Simpan Cabang",
  })}`;
}
