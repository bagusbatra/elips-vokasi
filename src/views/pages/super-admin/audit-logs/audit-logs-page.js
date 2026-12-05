import { icon } from "../../../components/common/icons.js";
import {
  badge,
  emptyState,
  escapeHtml,
  pageHeader,
} from "../../../components/common/ui.js";
import { formatDateTime } from "../../../../utils/formatters/date.js";
import { listActivity } from "../../../../services/notification/activity-service.js";

const ACTION_META = {
  login: { label: "Login", variant: "info" },
  logout: { label: "Logout", variant: "neutral" },
  create: { label: "Tambah", variant: "success" },
  update: { label: "Ubah", variant: "warning" },
  delete: { label: "Hapus", variant: "danger" },
  activate: { label: "Aktifkan", variant: "success" },
  deactivate: { label: "Nonaktifkan", variant: "danger" },
  seed: { label: "Seed", variant: "brand" },
};

const ENTITY_LABEL = {
  auth: "Autentikasi",
  user: "Pengguna",
  role: "Role",
  branch: "Cabang",
  program: "Program",
  "academic-year": "Tahun Akademik",
  system: "Sistem",
};

export function renderActivityPage() {
  const logs = listActivity(100);

  const rows = logs
    .map((log) => {
      const meta = ACTION_META[log.action] || {
        label: log.action,
        variant: "neutral",
      };
      return `<tr data-row>
        <td>${formatDateTime(log.createdAt)}</td>
        <td><strong>${escapeHtml(log.userName)}</strong></td>
        <td>${badge(meta.label, meta.variant)}</td>
        <td>${escapeHtml(ENTITY_LABEL[log.entity] || log.entity)}</td>
        <td>${escapeHtml(log.message)}</td>
      </tr>`;
    })
    .join("");

  return `${pageHeader({
    eyebrow: "Sistem / Activity Log",
    title: "Activity Log",
    description: "Jejak audit perubahan data penting. Menampilkan maksimal 100 aktivitas terakhir.",
    actions: badge(`${logs.length} aktivitas`, "neutral"),
  })}
  <section class="card card--flush">
    <div class="table-toolbar">
      <div class="table-toolbar__group">
        <div class="input-group" style="width:min(280px,100%)">
          <span class="input-group__icon">${icon("search", { size: 16 })}</span>
          <input class="input" type="search" placeholder="Cari aktivitas..." aria-label="Cari aktivitas" data-table-filter />
        </div>
      </div>
      <div class="table-toolbar__group">${badge("Read only", "neutral")}</div>
    </div>
    ${
      logs.length
        ? `<div class="table-wrap"><table class="data-table" id="activity-table">
          <thead><tr>
            <th scope="col">Waktu</th>
            <th scope="col">Pengguna</th>
            <th scope="col">Aksi</th>
            <th scope="col">Modul</th>
            <th scope="col">Keterangan</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table></div>`
        : emptyState({
            iconName: "activity",
            title: "Belum ada aktivitas",
            message: "Aktivitas pengguna akan tercatat di sini.",
          })
    }
  </section>`;
}
