import { icon } from "../components/common/icons.js";

function brand() {
  return `<a class="brand brand--light" href="/app.html" aria-label="Nusantara Tech Academic OS">
    <span class="brand__mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none"><path d="M9 22V10l7 7 7-7v12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
    <span class="brand__text">Nusantara<em>Tech</em><small>Academic OS</small></span>
  </a>`;
}

export function renderAuthLayout({ content }) {
  return `<div class="auth-layout">
    <aside class="auth-visual">
      ${brand()}
      <div class="auth-visual__content">
        <span class="badge badge--light">Portal Akademik Terpadu</span>
        <h1 class="auth-visual__title">Satu portal untuk seluruh perjalanan belajar.</h1>
        <p class="auth-visual__lead">Kelola administrasi, akademik, keuangan, dan pembelajaran dalam satu sistem yang saling terhubung.</p>
        <ul class="auth-visual__list">
          <li><span class="auth-visual__check">${icon("check", { size: 12 })}</span> Akses sesuai role dan permission</li>
          <li><span class="auth-visual__check">${icon("check", { size: 12 })}</span> Data siswa, kelas, dan pembayaran terintegrasi</li>
          <li><span class="auth-visual__check">${icon("check", { size: 12 })}</span> Portal siswa dan instruktur dalam satu tempat</li>
        </ul>
      </div>
      <figure class="auth-visual__quote">
        <p>“Sistem yang baik membuat setiap divisi bekerja di bagiannya, tetapi datanya tetap satu alur.”</p>
        <footer>
          <span class="avatar avatar--sm avatar--brand">BP</span>
          <div><strong>Bagus Prakoso</strong><small>Super Admin · Nusantara Tech</small></div>
        </footer>
      </figure>
    </aside>
    <main class="auth-panel" id="main-content">${content}</main>
  </div>`;
}
