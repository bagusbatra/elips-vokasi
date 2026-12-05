import { icon } from "../../../components/common/icons.js";
import {
  badge,
  button,
  escapeHtml,
  pageHeader,
} from "../../../components/common/ui.js";
import { formModal } from "../../../components/forms/form-controls.js";
import { PERMISSION_GROUPS } from "../../../../core/rbac/permission-catalog.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { listRoles } from "../../../../services/rbac/role-service.js";

function permissionMatrix() {
  const groups = PERMISSION_GROUPS.map(
    (group) => `<fieldset class="permission-group">
      <legend>${escapeHtml(group.module)} <small>${group.permissions.length} permission</small></legend>
      <div class="choice-grid">
        ${group.permissions
          .map(
            (permission) =>
              `<label class="choice"><input type="checkbox" name="permissionIds" value="${permission.key}" /> <span>${escapeHtml(
                permission.name
              )}</span></label>`
          )
          .join("")}
      </div>
    </fieldset>`
  ).join("");

  return `<div class="permission-matrix form-grid__full">${groups}</div>`;
}

function roleCard(role, canManage) {
  const locked = role.isLocked;
  return `<article class="role-card">
    <div class="role-card__head">
      <span class="role-card__icon">${icon(locked ? "shield" : "users", {
        size: 20,
      })}</span>
      ${locked ? badge("Full access", "brand") : badge("Dapat diatur", "success")}
    </div>
    <h3 class="role-card__title">${escapeHtml(role.name)}</h3>
    <p class="role-card__desc">${escapeHtml(role.description)}</p>
    <dl class="role-card__stats">
      <div><dt>Permission</dt><dd>${role.permissionCount}</dd></div>
      <div><dt>Pengguna</dt><dd>${role.userCount}</dd></div>
    </dl>
    <div class="role-card__foot">
      ${
        canManage
          ? button({
              label: locked ? "Terkunci" : "Atur Permission",
              variant: "secondary",
              size: "sm",
              iconName: "settings",
              attrs: locked
                ? "disabled"
                : `data-action="edit" data-entity="role" data-id="${role.id}"`,
            })
          : `<span class="text-faint text-xs">Hanya Super Admin yang dapat mengubah permission.</span>`
      }
    </div>
  </article>`;
}

export function renderRolesPage({ user }) {
  const roles = listRoles();
  const canManage = hasPermission(user, "roles.manage");
  const totalPermissions = PERMISSION_GROUPS.reduce(
    (total, group) => total + group.permissions.length,
    0
  );

  return `${pageHeader({
    eyebrow: "Sistem / Role & Permission",
    title: "Role & Permission",
    description: `Terdapat ${roles.length} role dan ${totalPermissions} permission. Hak akses selalu diperiksa lewat permission, bukan nama role.`,
    actions: badge(`${roles.length} role`, "brand"),
  })}
  <div class="content-stack">
    <div class="role-grid">
      ${roles.map((role) => roleCard(role, canManage)).join("")}
    </div>

    <section class="card card--flush">
      <div class="table-toolbar">
        <div>
          <h2 class="card__title">Katalog Permission</h2>
          <p class="card__subtitle">Permission dikelompokkan per modul dan dipakai lintas role.</p>
        </div>
        ${badge(`${totalPermissions} total`, "neutral")}
      </div>
      <div class="permission-catalog">
        ${PERMISSION_GROUPS.map(
          (group) => `<div class="permission-catalog__item">
            <span class="permission-catalog__module">${escapeHtml(group.module)}</span>
            <span class="permission-catalog__count">${group.permissions.length}</span>
          </div>`
        ).join("")}
      </div>
    </section>
  </div>

  ${formModal({
    id: "role-permissions-modal",
    form: "role-permissions",
    title: "Atur Permission Role",
    description: "Centang permission yang boleh diakses role ini.",
    fields: [permissionMatrix()],
    submitLabel: "Simpan Permission",
  })}`;
}
