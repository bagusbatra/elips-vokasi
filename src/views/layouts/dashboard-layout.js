import { icon } from "../components/common/icons.js";
import { avatar, escapeHtml } from "../components/common/ui.js";

function brand() {
  return `<a class="brand" href="#/dashboard" aria-label="Nusantara Tech Academic OS">
    <span class="brand__mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none"><path d="M9 22V10l7 7 7-7v12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
    <span class="brand__text">Nusantara<em>Tech</em><small>Academic OS</small></span>
  </a>`;
}

function navItem(item, activeNav) {
  const isActive = item.id === activeNav;
  const href = item.soon ? "#" : `#/${item.route}`;
  const soonAttr = item.soon
    ? ` data-nav-soon="Modul ${escapeHtml(item.label)} akan dibangun pada phase berikutnya."`
    : "";

  return `<a href="${href}" class="nav-item${isActive ? " is-active" : ""}"${
    isActive ? ' aria-current="page"' : ""
  }${soonAttr}>${icon(item.icon, {
    size: 18,
    className: "nav-item__icon",
  })}<span>${escapeHtml(item.label)}</span>${
    item.soon ? '<span class="nav-item__badge">Soon</span>' : ""
  }</a>`;
}

function sidebar({ user, navigation, activeNav }) {
  const sections = navigation
    .map(
      (section) => `<div class="sidebar__section">
        <span class="sidebar__label">${escapeHtml(section.label)}</span>
        ${section.items.map((item) => navItem(item, activeNav)).join("")}
      </div>`
    )
    .join("");

  const roleNames = user.roles.map((role) => role.name).join(", ");

  return `<aside class="sidebar" aria-label="Navigasi utama">
    <div class="sidebar__brand">${brand()}</div>
    <nav class="sidebar__nav">${sections}</nav>
    <div class="sidebar__footer">
      <div class="sidebar__note">
        <span class="sidebar__note-dot"></span>
        <div><strong>${escapeHtml(user.branch?.name || "Tanpa cabang")}</strong><small>Data tersimpan lokal</small></div>
      </div>
      <div class="sidebar-user">
        ${avatar(user.name, "sm")}
        <span class="sidebar-user__meta"><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(roleNames)}</small></span>
        <button class="sidebar-user__action" type="button" aria-label="Keluar" data-action="logout" title="Keluar">${icon(
          "logout",
          { size: 16 }
        )}</button>
      </div>
    </div>
  </aside>`;
}

export function renderDashboardLayout({
  content,
  user,
  navigation,
  activeNav = "dashboard",
  title = "Dashboard",
  breadcrumb = "Workspace / Dashboard",
}) {
  const roleNames = user.roles.map((role) => role.name).join(", ");

  return `<div class="dashboard-layout" data-layout-root>
    ${sidebar({ user, navigation, activeNav })}
    <button class="sidebar-backdrop" type="button" data-sidebar-close aria-label="Tutup navigasi"></button>
    <div class="dashboard-main">
      <header class="topbar">
        <div class="topbar__left">
          <button class="topbar__menu" type="button" data-sidebar-toggle aria-label="Buka navigasi" aria-expanded="false">${icon(
            "menu",
            { size: 19 }
          )}</button>
          <div class="topbar__titles">
            <span class="breadcrumb">${escapeHtml(breadcrumb)}</span>
            <strong class="topbar__title">${escapeHtml(title)}</strong>
          </div>
        </div>
        <div class="topbar__right">
          <label class="topbar__search">
            ${icon("search", { size: 15 })}
            <input type="search" placeholder="Cari menu atau data..." aria-label="Cari" />
            <kbd>⌘ K</kbd>
          </label>
          <button class="icon-btn" type="button" aria-label="Notifikasi" data-toast="Belum ada notifikasi baru.">${icon(
            "bell",
            { size: 18 }
          )}<span class="icon-btn__dot"></span></button>
          <button class="icon-btn" type="button" aria-label="Bantuan" data-toast="Pusat bantuan akan tersedia pada phase berikutnya.">${icon(
            "help",
            { size: 18 }
          )}</button>
          <button class="topbar__user" type="button" data-nav-soon="Menu profil akan aktif pada phase berikutnya.">
            ${avatar(user.name, "sm")}
            <span class="topbar__user-meta"><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(roleNames)}</small></span>
            ${icon("chevron-down", { size: 14 })}
          </button>
        </div>
      </header>
      <main class="page" id="main-content">${content}</main>
    </div>
  </div>`;
}
