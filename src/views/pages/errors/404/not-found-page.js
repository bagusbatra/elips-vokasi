import { icon } from "../../../components/common/icons.js";

export function renderNotFoundPage() {
  return `<div class="state-page">
    <span class="state-page__code">404</span>
    <span class="state-page__icon">${icon("search", { size: 30 })}</span>
    <h1>Halaman tidak ditemukan</h1>
    <p>Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
    <a class="btn btn--primary" href="#/dashboard">${icon("dashboard", {
      size: 17,
    })}<span>Kembali ke Dashboard</span></a>
  </div>`;
}
