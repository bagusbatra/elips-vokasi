import { icon } from "../../../components/common/icons.js";
import { escapeHtml } from "../../../components/common/ui.js";

export function renderForbiddenPage({ permission = "" } = {}) {
  return `<div class="state-page">
    <span class="state-page__code">403</span>
    <span class="state-page__icon">${icon("shield", { size: 30 })}</span>
    <h1>Akses ditolak</h1>
    <p>Role Anda tidak memiliki permission <code class="text-mono">${escapeHtml(permission || "yang dibutuhkan")}</code> untuk membuka halaman ini.</p>
    <a class="btn btn--primary" href="#/dashboard">${icon("dashboard", {
      size: 17,
    })}<span>Kembali ke Dashboard</span></a>
  </div>`;
}
