import { icon } from "../../../components/common/icons.js";
import {
  avatar,
  badge,
  button,
  escapeHtml,
  emptyState,
  iconButton,
  pageHeader,
} from "../../../components/common/ui.js";
import { field, formModal } from "../../../components/forms/form-controls.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { timeAgo } from "../../../../utils/formatters/date.js";
import { listUsers } from "../../../../services/user/user-service.js";
import { listRoles } from "../../../../services/rbac/role-service.js";
import { listBranches } from "../../../../services/organization/branch-service.js";

function roleCell(userItem) {
  const [first, ...rest] = userItem.roleNames;
  if (!first) return badge("Tanpa role", "danger");
  return `<span class="badge-stack">${badge(first, "brand")}${
    rest.length ? badge(`+${rest.length}`, "neutral") : ""
  }</span>`;
}

function row(userItem, canUpdate, canDelete) {
  const isActive = userItem.status === "active";
  const actions = [
    canUpdate
      ? iconButton({
          iconName: "edit",
          label: `Edit ${userItem.name}`,
          size: "sm",
          attrs: `data-action="edit" data-entity="user" data-id="${userItem.id}"`,
        })
      : "",
    canUpdate
      ? iconButton({
          iconName: isActive ? "lock" : "check",
          label: isActive ? "Nonaktifkan" : "Aktifkan",
          size: "sm",
          attrs: `data-action="toggle" data-entity="user" data-id="${userItem.id}"`,
        })
      : "",
    canDelete
      ? iconButton({
          iconName: "trash",
          label: `Hapus ${userItem.name}`,
          variant: "ghost",
          size: "sm",
          attrs: `data-action="delete" data-entity="user" data-id="${userItem.id}"`,
        })
      : "",
  ].join("");

  return `<tr data-row>
    <td>
      <div class="table-user">
        ${avatar(userItem.name, "sm")}
        <div><strong>${escapeHtml(userItem.name)}</strong><small>${escapeHtml(
    userItem.email
  )}</small></div>
      </div>
    </td>
    <td>${roleCell(userItem)}</td>
    <td>${escapeHtml(userItem.branchName)}</td>
    <td>${badge(
      isActive ? "Aktif" : "Nonaktif",
      isActive ? "success" : "danger",
      true
    )}</td>
    <td>${userItem.lastActiveAt ? timeAgo(userItem.lastActiveAt) : "Belum pernah"}</td>
    <td><div class="table-actions">${actions || "—"}</div></td>
  </tr>`;
}

export function renderUsersPage({ user }) {
  const users = listUsers();
  const roles = listRoles();
  const branches = listBranches();
  const canCreate = hasPermission(user, "users.create");
  const canUpdate = hasPermission(user, "users.update");
  const canDelete = hasPermission(user, "users.delete");

  const activeCount = users.filter((item) => item.status === "active").length;
  const scopeNames = roles.map((role) => role.name).join(", ");

  const fields = [
    field({ name: "name", label: "Nama Lengkap", required: true, placeholder: "Contoh: Bagus Prakoso" }),
    field({ name: "email", label: "Email", type: "email", required: true, placeholder: "nama@nusantaratech.id" }),
    field({ name: "password", label: "Password", type: "password", placeholder: "Kosongkan jika tidak diubah", hint: "Minimal 6 karakter." }),
    field({ name: "phone", label: "No. Telepon", type: "tel", placeholder: "0812-xxxx-xxxx" }),
    field({
      name: "branchId",
      label: "Cabang",
      type: "select",
      required: true,
      options: branches.map((branch) => ({ value: branch.id, label: branch.name })),
    }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: [
        { value: "active", label: "Aktif" },
        { value: "inactive", label: "Nonaktif" },
      ],
    }),
    field({
      name: "roleIds",
      label: "Role",
      type: "checkbox-group",
      required: true,
      colSpan: "full",
      options: roles.map((role) => ({ value: role.id, label: role.name })),
      hint: "Satu pengguna boleh memiliki lebih dari satu role.",
    }),
  ];

  const body = users.length
    ? `<div class="table-wrap">
        <table class="data-table" id="users-table">
          <thead><tr>
            <th scope="col">Pengguna</th>
            <th scope="col">Role</th>
            <th scope="col">Cabang</th>
            <th scope="col">Status</th>
            <th scope="col">Terakhir Aktif</th>
            <th scope="col">Aksi</th>
          </tr></thead>
          <tbody>${users.map((item) => row(item, canUpdate, canDelete)).join("")}</tbody>
        </table>
      </div>`
    : emptyState({
        iconName: "users",
        title: "Belum ada pengguna",
        message: "Tambahkan pengguna pertama untuk mulai mengelola akses.",
      });

  return `${pageHeader({
    eyebrow: "Sistem / Pengguna",
    title: "Manajemen Pengguna",
    description: `${users.length} akun terdaftar, ${activeCount} aktif. Role yang tersedia: ${escapeHtml(
      scopeNames
    )}.`,
    actions: canCreate
      ? button({
          label: "Tambah Pengguna",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="user"',
        })
      : "",
  })}
  <section class="card card--flush">
    <div class="table-toolbar">
      <div class="table-toolbar__group">
        <div class="input-group" style="width:min(280px,100%)">
          <span class="input-group__icon">${icon("search", { size: 16 })}</span>
          <input class="input" type="search" placeholder="Cari nama, email, role..." aria-label="Cari pengguna" data-table-filter />
        </div>
      </div>
      <div class="table-toolbar__group">
        ${badge(`${activeCount} aktif`, "success", true)}
        ${badge(`${users.length - activeCount} nonaktif`, "neutral")}
      </div>
    </div>
    ${body}
  </section>
  ${formModal({
    id: "user-modal",
    form: "user",
    title: "Tambah Pengguna",
    description: "Buat akun dan tentukan role serta cabang penempatannya.",
    fields,
    submitLabel: "Simpan Pengguna",
  })}`;
}
