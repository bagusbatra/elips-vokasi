import { icon } from "../../components/common/icons.js";
import {
  badge,
  button,
  escapeHtml,
  pageHeader,
  statCard,
} from "../../components/common/ui.js";
import { hasPermission } from "../../../core/rbac/rbac.js";
import { formatDate, timeAgo } from "../../../utils/formatters/date.js";
import { formatCurrency } from "../../../utils/formatters/currency.js";
import { getDashboardData } from "../../../services/dashboard/dashboard-service.js";

function buildStats(user, data) {
  const stats = [];

  if (hasPermission(user, "users.view")) {
    stats.push(
      statCard({
        label: "Total Pengguna",
        value: data.counts.users,
        iconName: "users",
        helper: `${data.counts.activeUsers} akun aktif`,
      })
    );
  }

  if (hasPermission(user, "branches.view")) {
    stats.push(
      statCard({
        label: "Cabang",
        value: data.counts.branches,
        iconName: "building",
        helper: "Multi-branch aktif",
      })
    );
  }

  if (hasPermission(user, "programs.view")) {
    stats.push(
      statCard({
        label: "Program Studi",
        value: data.counts.programs,
        iconName: "book",
        helper: "Program berjalan",
      })
    );
  }

  if (hasPermission(user, "academic-years.view")) {
    stats.push(
      statCard({
        label: "Tahun Akademik",
        value: data.counts.academicYears,
        iconName: "calendar",
        helper: data.currentYear
          ? `Aktif: ${data.currentYear.code}`
          : "Belum ada yang aktif",
      })
    );
  }

  if (hasPermission(user, "leads.view")) {
    stats.push(
      statCard({
        label: "Lead Marketing",
        value: data.counts.leads,
        iconName: "users",
        helper: `${data.counts.newLeads} baru · ${data.counts.registeredLeads} mendaftar`,
      })
    );
  }

  if (hasPermission(user, "followups.view")) {
    stats.push(
      statCard({
        label: "Follow-up",
        value: data.counts.followUps,
        iconName: "message",
        helper: `${data.counts.overdueFollowUps} terlambat · ${data.counts.scheduledFollowUps} terjadwal`,
      })
    );
  }

  if (hasPermission(user, "registrations.view")) {
    stats.push(
      statCard({
        label: "Pendaftaran",
        value: data.counts.registrations,
        iconName: "file-text",
        helper: `${data.counts.pendingRegistrations} menunggu · ${data.counts.enrolledRegistrations} jadi siswa`,
      })
    );
  }

  if (hasPermission(user, "students.view")) {
    stats.push(
      statCard({
        label: "Siswa Aktif",
        value: data.counts.activeStudents,
        iconName: "graduation",
        helper: `${data.counts.students} total siswa`,
      })
    );
  }

  if (hasPermission(user, "billing.view")) {
    stats.push(
      statCard({
        label: "Tagihan Aktif",
        value: data.counts.billings,
        iconName: "receipt",
        helper: `${data.counts.unpaidBillings} belum lunas · ${formatCurrency(data.counts.outstandingAmount)} sisa`,
      })
    );
  }

  if (stats.length < 4 && data.currentYear) {
    stats.push(
      statCard({
        label: "Periode Aktif",
        value: data.currentYear.code,
        iconName: "clock",
        helper: `${formatDate(data.currentYear.startDate)} — ${formatDate(
          data.currentYear.endDate
        )}`,
      })
    );
  }

  if (stats.length < 4) {
    stats.push(
      statCard({
        label: "Role Anda",
        value: user.roles.map((role) => role.name).join(", ") || "—",
        iconName: "shield",
        helper: `${user.permissions.length} permission aktif`,
      })
    );
  }

  return stats.slice(0, 4);
}

function quickLinks(navigation) {
  const items = navigation
    .flatMap((section) => section.items)
    .filter((item) => item.route && item.id !== "dashboard")
    .slice(0, 6);

  if (!items.length) {
    return `<p class="text-soft text-sm">Belum ada modul yang bisa dibuka untuk role ini.</p>`;
  }

  return `<div class="quick-links">${items
    .map(
      (item) => `<a class="quick-link" href="#/${item.route}">
        <span class="quick-link__icon">${icon(item.icon, { size: 18 })}</span>
        <span class="quick-link__label">${escapeHtml(item.label)}</span>
        ${icon("chevron-right", { size: 15 })}
      </a>`
    )
    .join("")}</div>`;
}

function upcomingModules(navigation) {
  const items = navigation
    .flatMap((section) => section.items)
    .filter((item) => item.soon)
    .slice(0, 8);

  if (!items.length) return "";
  return `<div class="module-chips">${items
    .map(
      (item) => `<span class="chip"><span class="chip__dot"></span>${escapeHtml(
        item.label
      )}</span>`
    )
    .join("")}</div>`;
}

function activityList(logs) {
  if (!logs.length) {
    return `<p class="text-soft text-sm">Belum ada aktivitas tercatat.</p>`;
  }

  return `<ul class="activity-list">${logs
    .map(
      (log) => `<li class="activity-item">
        <span class="activity-item__dot"></span>
        <div class="activity-item__body">
          <p>${escapeHtml(log.message)}</p>
          <small>${escapeHtml(log.userName)} · ${timeAgo(log.createdAt)}</small>
        </div>
      </li>`
    )
    .join("")}</ul>`;
}

export function renderDashboardPage({ user, navigation }) {
  const data = getDashboardData(user);
  const firstName = user.name.split(" ")[0];
  const roleNames = user.roles.map((role) => role.name).join(", ");

  const actions = hasPermission(user, "settings.manage")
    ? `${button({
        label: "Reset Data Demo",
        variant: "secondary",
        iconName: "refresh",
        attrs: 'data-action="reset-demo"',
      })}`
    : "";

  return `${pageHeader({
    eyebrow: "Phase 2 · Marketing & Admission",
    title: `Selamat datang, ${escapeHtml(firstName)}`,
    description: `Anda masuk sebagai ${escapeHtml(
      roleNames
    )}. Ringkasan di bawah mengikuti permission yang dimiliki role Anda.`,
    actions,
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${buildStats(user, data).join("")}
    </section>

    <div class="dashboard-grid">
      <section class="card">
        <div class="card__header">
          <div>
            <h2 class="card__title">Akses Cepat</h2>
            <p class="card__subtitle">Modul yang sudah tersedia untuk role Anda.</p>
          </div>
          ${badge(`${user.permissions.length} permission`, "brand")}
        </div>
        <div class="card__body">${quickLinks(navigation)}</div>
      </section>

      <section class="card">
        <div class="card__header">
          <div>
            <h2 class="card__title">Aktivitas Terbaru</h2>
            <p class="card__subtitle">Perubahan terakhir di sistem.</p>
          </div>
          ${hasPermission(user, "activity.view") ? badge("Live", "success", true) : ""}
        </div>
        <div class="card__body">
          ${
            hasPermission(user, "activity.view")
              ? activityList(data.recentActivity)
              : `<p class="text-soft text-sm">Activity log hanya dapat dilihat Super Admin.</p>
                 <div class="divider"></div>
                 <p class="ui-subhead" style="margin-top:0">Modul role Anda</p>
                 ${upcomingModules(navigation)}`
          }
        </div>
      </section>
    </div>

    <section class="welcome-panel">
      <div class="welcome-panel__body">
        <span class="badge badge--light">Phase 2 aktif</span>
        <h2>Dari lead sampai siswa aktif.</h2>
        <p>Lead, pipeline, dan follow-up kini terhubung ke proses pendaftaran. Verifikasi berkas, terima pendaftar, lalu konversi menjadi siswa aktif dengan nomor induk otomatis.</p>
      </div>
      <div class="welcome-panel__side">
        <div><span>Cabang</span><strong>${escapeHtml(
          user.branch?.name || "—"
        )}</strong></div>
        <div><span>Tahun Aktif</span><strong>${escapeHtml(
          data.currentYear?.code || "—"
        )}</strong></div>
      </div>
    </section>

    ${
      hasPermission(user, "settings.manage")
        ? `<section class="card"><div class="card__body demo-row" style="justify-content:space-between;flex-wrap:wrap;gap:12px">
            <div><h3 class="card__title">Referensi Desain</h3><p class="card__subtitle">Buka UI Kit untuk melihat seluruh komponen design system.</p></div>
            <a class="btn btn--secondary" href="#/ui-kit">${icon("layers", {
              size: 17,
            })}<span>Buka UI Kit</span></a>
          </div></section>`
        : ""
    }
  </div>`;
}
