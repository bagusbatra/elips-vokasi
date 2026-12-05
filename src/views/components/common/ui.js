import { icon } from "./icons.js";

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function button({
  label = "",
  variant = "primary",
  size = "md",
  iconName = "",
  iconPosition = "left",
  className = "",
  attrs = "",
  type = "button",
} = {}) {
  const sizeClass = size === "sm" ? " btn--sm" : size === "lg" ? " btn--lg" : "";
  const iconMarkup = iconName
    ? icon(iconName, { size: size === "sm" ? 15 : 17 })
    : "";
  const classes = `btn btn--${variant}${sizeClass}${className ? ` ${className}` : ""}`;

  return `<button type="${type}" class="${classes}" ${attrs}>${
    iconPosition === "left" ? iconMarkup : ""
  }<span>${label}</span>${
    iconPosition === "right" ? iconMarkup : ""
  }</button>`;
}

export function iconButton({
  iconName,
  label,
  variant = "ghost",
  size = "md",
  className = "",
  attrs = "",
} = {}) {
  const sizeClass = size === "sm" ? " btn--sm" : size === "lg" ? " btn--lg" : "";
  return `<button type="button" class="btn btn--${variant} btn--icon${sizeClass}${
    className ? ` ${className}` : ""
  }" aria-label="${escapeHtml(label)}" ${attrs}>${icon(iconName, {
    size: size === "sm" ? 15 : 17,
  })}</button>`;
}

export function badge(label, variant = "neutral", dot = false) {
  return `<span class="badge badge--${variant}">${
    dot ? '<span class="badge__dot"></span>' : ""
  }${label}</span>`;
}

export function avatar(name, size = "md", variant = "brand") {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return `<span class="avatar avatar--${size} avatar--${variant}" aria-hidden="true">${initials}</span>`;
}

export function pageHeader({ eyebrow = "", title, description = "", actions = "" }) {
  return `<header class="page-header">
    <div class="page-header__copy">
      ${eyebrow ? `<div class="eyebrow page-header__eyebrow">${eyebrow}</div>` : ""}
      <h1 class="page-header__title">${title}</h1>
      ${description ? `<p class="page-header__desc">${description}</p>` : ""}
    </div>
    ${actions ? `<div class="page-header__actions">${actions}</div>` : ""}
  </header>`;
}

export function statCard({
  label,
  value,
  iconName = "chart",
  trend = "",
  direction = "up",
  helper = "",
} = {}) {
  return `<article class="stat-card">
    <div class="stat-card__top">
      <div class="stat-card__icon">${icon(iconName, { size: 19 })}</div>
      ${trend ? `<span class="trend trend--${direction}">${icon(direction === "up" ? "arrow-up" : "arrow-down", { size: 12 })}${trend}</span>` : ""}
    </div>
    <div class="stat-card__label">${label}</div>
    <div class="stat-card__value">${value}</div>
    <div class="stat-card__meta">${helper}</div>
  </article>`;
}

export function alert({ variant = "info", title = "", message = "", iconName = "" } = {}) {
  const defaultIcons = {
    success: "check-circle",
    warning: "alert-circle",
    danger: "alert-circle",
    info: "info",
  };
  return `<div class="alert alert--${variant}">
    <span class="alert__icon">${icon(iconName || defaultIcons[variant], { size: 18 })}</span>
    <div><strong class="alert__title">${title}</strong><span class="alert__message">${message}</span></div>
  </div>`;
}

export function emptyState({ iconName = "folder", title, message, action = "" } = {}) {
  return `<div class="empty-state">
    <span class="empty-state__icon">${icon(iconName, { size: 23 })}</span>
    <h3 class="empty-state__title">${title}</h3>
    <p class="empty-state__message">${message}</p>
    ${action ? `<div class="empty-state__action">${action}</div>` : ""}
  </div>`;
}

export function skeleton({ width = "100%", height = "10px", className = "" } = {}) {
  return `<div class="skeleton ${className}" style="width:${width};height:${height}"></div>`;
}

export function tabs(id, items, activeIndex = 0) {
  const nav = items
    .map(
      (item, index) =>
        `<button type="button" class="tab${index === activeIndex ? " is-active" : ""}" role="tab" id="${id}-tab-${index}" aria-controls="${id}-panel-${index}" aria-selected="${index === activeIndex}" data-tab="${id}-${index}">${item.label}</button>`
    )
    .join("");

  const panels = items
    .map(
      (item, index) =>
        `<div class="tab-panel" role="tabpanel" id="${id}-panel-${index}" aria-labelledby="${id}-tab-${index}" data-tab-panel="${id}-${index}"${index === activeIndex ? "" : " hidden"}>${item.content}</div>`
    )
    .join("");

  return `<div class="tabs" data-tabs="${id}"><div class="tabs__nav" role="tablist" aria-label="Contoh tab">${nav}</div>${panels}</div>`;
}

export function dataTable({ columns, rows }) {
  const head = columns.map((column) => `<th scope="col">${column}</th>`).join("");
  const body = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`
    )
    .join("");
  return `<div class="table-wrap"><table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function sectionCard({ id = "", title, description = "", tag = "", body }) {
  return `<section class="card ui-section"${id ? ` id="${id}"` : ""}>
    <div class="ui-section__head">
      <div>
        <div class="ui-section__title-row">
          <h2 class="ui-section__title">${title}</h2>
          ${tag ? `<span class="ui-section__tag">${tag}</span>` : ""}
        </div>
        ${description ? `<p class="ui-section__desc">${description}</p>` : ""}
      </div>
    </div>
    <div class="ui-section__body">${body}</div>
  </section>`;
}
