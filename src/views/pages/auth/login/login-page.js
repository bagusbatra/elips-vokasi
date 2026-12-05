import { icon } from "../../../components/common/icons.js";
import { alert, escapeHtml } from "../../../components/common/ui.js";
import { DEFAULT_CREDENTIALS } from "../../../../core/database/seed.js";

export function renderLoginPage({ error = "", email = "" } = {}) {
  const demoRows = DEFAULT_CREDENTIALS.map(
    (account) => `<button class="demo-account" type="button" data-demo-login="${escapeHtml(account.email)}" data-demo-password="${escapeHtml(account.password)}">
      <span class="demo-account__role">${escapeHtml(account.roleName)}</span>
      <span class="demo-account__email">${escapeHtml(account.email)}</span>
      <span class="demo-account__use">${icon("arrow-right", { size: 14 })}</span>
    </button>`
  ).join("");

  return `<div class="auth-card">
    <div class="auth-card__head">
      <span class="eyebrow">Selamat datang kembali</span>
      <h1>Masuk ke portal</h1>
      <p>Gunakan akun yang diberikan oleh admin lembaga.</p>
    </div>

    ${error ? alert({ variant: "danger", title: "Login gagal", message: error }) : ""}

    <form class="auth-form" data-form="login" novalidate>
      <div class="field">
        <label class="field__label" for="login-email">Email</label>
        <div class="input-group">
          <span class="input-group__icon">${icon("mail", { size: 16 })}</span>
          <input class="input" id="login-email" name="email" type="email" value="${escapeHtml(email)}" placeholder="nama@nusantaratech.id" autocomplete="email" required />
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="login-password">Password</label>
        <div class="input-group input-group--trailing">
          <input class="input" id="login-password" name="password" type="password" placeholder="Masukkan password" autocomplete="current-password" required />
          <button class="input-group__action" type="button" data-password-toggle aria-label="Tampilkan password">${icon(
            "eye",
            { size: 16 }
          )}</button>
        </div>
      </div>
      <div class="auth-form__row">
        <label class="choice"><input type="checkbox" name="remember" checked /> Ingat saya</label>
        <button class="link-btn" type="button" data-demo-action="Reset password akan tersedia pada phase berikutnya.">Lupa password?</button>
      </div>
      <button class="btn btn--primary btn--block btn--lg" type="submit">Masuk ke Portal ${icon(
        "arrow-right",
        { size: 17 }
      )}</button>
    </form>

    <div class="auth-demo">
      <span>Akun demo — klik untuk mengisi otomatis</span>
      <div class="demo-accounts">${demoRows}</div>
      <p class="demo-hint">Password demo ditampilkan untuk keperluan pengujian lokal saja.</p>
    </div>

    <p class="auth-card__foot">Data akun tersimpan di localStorage browser ini.</p>
  </div>`;
}
