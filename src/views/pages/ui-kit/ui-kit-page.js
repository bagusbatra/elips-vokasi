import { icon, iconNames } from "../../components/common/icons.js";
import {
  alert,
  avatar,
  badge,
  button,
  dataTable,
  emptyState,
  iconButton,
  pageHeader,
  sectionCard,
  skeleton,
  statCard,
  tabs,
} from "../../components/common/ui.js";

const COLORS = [
  ["Primary 500", "#f9620f", "primary-500"],
  ["Primary 600", "#ea4a06", "primary-600"],
  ["Primary 50", "#fff4ed", "primary-50"],
  ["Ink", "#1c1a17", "neutral-900"],
  ["Surface", "#f6f5f3", "surface-page"],
  ["Success", "#16a34a", "success-600"],
  ["Warning", "#d97706", "warning-600"],
  ["Danger", "#dc2626", "danger-600"],
  ["Info", "#2563eb", "info-600"],
  ["Border", "#e5e3df", "border"],
];

const SPACING = [
  ["4", "space-1", "4px"],
  ["8", "space-2", "8px"],
  ["12", "space-3", "12px"],
  ["16", "space-4", "16px"],
  ["20", "space-5", "20px"],
  ["24", "space-6", "24px"],
  ["32", "space-8", "32px"],
  ["40", "space-10", "40px"],
];

const RADII = [
  ["6px", "xs"],
  ["8px", "sm"],
  ["12px", "md"],
  ["16px", "lg"],
  ["24px", "xl"],
  ["999px", "pill"],
];

const SHADOWS = [
  ["shadow-xs", "XS"],
  ["shadow-sm", "SM"],
  ["shadow-md", "MD"],
  ["shadow-lg", "LG"],
];

const PAGE_ICONS = [
  "dashboard", "users", "shield", "building", "settings", "activity", "chart",
  "book", "wallet", "calendar", "graduation", "help", "search", "bell", "mail",
  "lock", "eye", "filter", "refresh", "layers", "credit-card", "receipt",
  "percent", "cash", "message", "clock", "home", "file-text", "play", "star",
  "grid", "list", "sparkles", "folder", "download", "upload", "edit", "trash",
];

function tokensSection() {
  return sectionCard({
    tag: "0.1",
    title: "Design Tokens",
    description: "Warna, tipografi, spacing, radius, dan elevation adalah sumber kebenaran visual. Komponen tidak boleh memakai nilai acak di luar token.",
    body: `
      <h3 class="ui-subhead">Warna</h3>
      <div class="swatch-grid">
        ${COLORS.map(
          ([name, value, token]) => `<button class="swatch" type="button" data-copy-color="${value}" title="Salin ${value}">
            <span class="swatch__color" style="--swatch:${value}"></span>
            <span class="swatch__name">${name}</span>
            <span class="swatch__value">--${token}</span>
          </button>`
        ).join("")}
      </div>
      <h3 class="ui-subhead">Tipografi</h3>
      <div>
        <div class="type-row"><span class="type-sample--display">Siap Kerja</span><span class="type-meta">Sora 800 · 32/38</span></div>
        <div class="type-row"><span class="type-sample--h2">Academic Dashboard</span><span class="type-meta">Sora 800 · 24/29</span></div>
        <div class="type-row"><span class="type-sample--h3">Manajemen Pengguna</span><span class="type-meta">Sora 700 · 18/22</span></div>
        <div class="type-row"><span class="type-sample--body">Data akademik, keuangan, dan pembelajaran dalam satu alur yang saling terhubung.</span><span class="type-meta">Inter 400 · 13.5/21</span></div>
        <div class="type-row"><span class="type-sample--caption">Diperbarui 2 menit lalu</span><span class="type-meta">Inter 400 · 11/16</span></div>
      </div>
      <h3 class="ui-subhead">Spacing &amp; Radius</h3>
      <div class="demo-grid-2">
        <div class="demo-surface demo-surface--white">
          <div class="scale-list">
            ${SPACING.map(([label, , px]) => `<div class="scale-row"><span class="scale-label">${label}</span><span class="scale-bar" style="width:${px}"></span><span class="scale-value">${px}</span></div>`).join("")}
          </div>
        </div>
        <div class="demo-surface demo-surface--white">
          <div class="radius-grid">
            ${RADII.map(([value, token]) => `<div class="token-tile"><div class="token-tile__box" style="border-radius:${value}"></div><span class="token-tile__name">${token} · ${value}</span></div>`).join("")}
          </div>
        </div>
      </div>
      <h3 class="ui-subhead">Elevation</h3>
      <div class="shadow-grid">
        ${SHADOWS.map(([token, label]) => `<div class="token-tile"><div class="token-tile__box" style="box-shadow:var(--${token})"></div><span class="token-tile__name">${label} · --${token}</span></div>`).join("")}
      </div>`,
  });
}

function buttonsSection() {
  return sectionCard({
    tag: "0.3",
    title: "Buttons",
    description: "Gunakan satu primary action per area. Variant sekunder untuk aksi pendukung, ghost untuk navigasi ringan, dan danger untuk aksi destruktif.",
    body: `
      <h3 class="ui-subhead">Variant</h3>
      <div class="demo-row">
        ${button({ label: "Simpan Perubahan", variant: "primary", iconName: "check", attrs: 'data-demo-action="Aksi primary berhasil dijalankan (demo)."' })}
        ${button({ label: "Ekspor Data", variant: "secondary", iconName: "download", attrs: 'data-demo-action="Ekspor akan aktif pada phase berikutnya."' })}
        ${button({ label: "Lihat Detail", variant: "ghost", iconName: "external-link", attrs: 'data-demo-action="Detail akan dibuka pada phase berikutnya."' })}
        ${button({ label: "Hapus", variant: "danger", iconName: "trash", attrs: 'data-demo-action="Aksi hapus membutuhkan konfirmasi."' })}
        <button class="link-btn" type="button" data-demo-action="Link action akan aktif pada phase berikutnya.">Tambah data</button>
      </div>
      <h3 class="ui-subhead">Ukuran &amp; Ikon</h3>
      <div class="demo-row">
        ${button({ label: "Small", size: "sm", variant: "secondary" })}
        ${button({ label: "Medium", size: "md", variant: "secondary" })}
        ${button({ label: "Large", size: "lg", variant: "secondary" })}
        ${iconButton({ iconName: "plus", label: "Tambah" })}
        ${iconButton({ iconName: "edit", label: "Edit", variant: "secondary" })}
        ${iconButton({ iconName: "trash", label: "Hapus", variant: "ghost" })}
      </div>
      <h3 class="ui-subhead">State</h3>
      <div class="demo-row">
        ${button({ label: "Nonaktif", variant: "primary", attrs: "disabled" })}
        <button class="btn btn--primary is-loading" type="button"><span class="btn__spinner"></span><span>Menyimpan...</span></button>
        ${button({ label: "Full Width", variant: "secondary", className: "w-full", attrs: 'data-demo-action="Tombol full width."' })}
      </div>`,
  });
}

function formsSection() {
  return sectionCard({
    tag: "0.3",
    title: "Form Controls",
    description: "Semua field memiliki label, hint, dan pesan error yang jelas. Gunakan input group untuk ikon dan aksi tambahan.",
    body: `
      <div class="form-grid">
        <div class="field">
          <label class="field__label" for="demo-name">Nama Lengkap <span class="field__required">*</span></label>
          <div class="input-group">
            <span class="input-group__icon">${icon("user", { size: 16 })}</span>
            <input class="input" id="demo-name" type="text" placeholder="Contoh: Bagus Prakoso" />
          </div>
          <span class="field__hint">Sesuai dokumen identitas.</span>
        </div>
        <div class="field">
          <label class="field__label" for="demo-email">Email <span class="field__required">*</span></label>
          <input class="input is-invalid" id="demo-email" type="email" value="bagus@" />
          <span class="field__error">Format email tidak valid.</span>
        </div>
        <div class="field">
          <label class="field__label" for="demo-program">Program Studi</label>
          <select class="select" id="demo-program">
            <option>Software Engineering</option>
            <option>Data &amp; Digital Analytics</option>
            <option>Cloud &amp; Network Engineer</option>
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="demo-branch">Cabang</label>
          <select class="select" id="demo-branch">
            <option>Cabang Pusat — Jakarta</option>
            <option>Cabang Bandung</option>
            <option>Cabang Surabaya</option>
          </select>
        </div>
        <div class="field form-grid__full">
          <label class="field__label" for="demo-note">Catatan</label>
          <textarea class="textarea" id="demo-note" placeholder="Tambahkan catatan internal..."></textarea>
        </div>
        <div class="field form-grid__full">
          <label class="field__label" for="demo-search">Pencarian</label>
          <div class="input-group">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" id="demo-search" type="search" placeholder="Cari nama, email, atau role..." />
          </div>
        </div>
        <div class="demo-surface demo-surface--white">
          <div class="demo-label">Pilihan</div>
          <div class="choice--stack">
            <label class="choice"><input type="checkbox" checked /> Aktifkan akun</label>
            <label class="choice"><input type="checkbox" /> Kirim notifikasi email</label>
            <label class="choice"><input type="radio" name="demo-status" checked /> Status aktif</label>
            <label class="choice"><input type="radio" name="demo-status" /> Status nonaktif</label>
          </div>
        </div>
        <div class="demo-surface demo-surface--white">
          <div class="demo-label">Switch</div>
          <div class="demo-stack">
            <label class="switch"><input type="checkbox" checked /><span class="switch__track"></span><span class="switch__label">Notifikasi email</span></label>
            <label class="switch"><input type="checkbox" /><span class="switch__track"></span><span class="switch__label">Notifikasi WhatsApp</span></label>
          </div>
        </div>
      </div>
      <div class="form-actions" style="margin-top:18px">
        ${button({ label: "Simpan", variant: "primary", iconName: "check", attrs: 'data-demo-action="Form demo disimpan secara visual."' })}
        ${button({ label: "Batal", variant: "secondary", attrs: 'data-demo-action="Form dibatalkan."' })}
      </div>`,
  });
}

function dataDisplaySection() {
  return sectionCard({
    tag: "0.3",
    title: "Badges, Avatars & Cards",
    description: "Elemen identitas dan status untuk mempercepat pemindaian informasi di tabel, kartu, dan header.",
    body: `
      <div class="demo-grid-3">
        <div class="demo-surface demo-surface--white">
          <div class="demo-label">Badge Status</div>
          <div class="demo-row">${badge("Aktif", "success", true)} ${badge("Cuti", "warning", true)} ${badge("Nonaktif", "danger", true)} ${badge("Baru", "brand")}</div>
          <div class="demo-row" style="margin-top:10px">${badge("Terverifikasi", "info")} ${badge("Menunggu", "neutral")} ${badge("Lulus", "success")}</div>
        </div>
        <div class="demo-surface demo-surface--white">
          <div class="demo-label">Avatar</div>
          <div class="demo-row">${avatar("Bagus Prakoso", "xs")} ${avatar("Rizky Ananda", "sm")} ${avatar("Dewi Sartika", "md", "green")} ${avatar("Nadia Putri", "lg", "blue")} ${avatar("Andi Wijaya", "xl", "amber")}</div>
          <div class="avatar-group" style="margin-top:12px">${avatar("Rizky Ananda", "sm", "brand")} ${avatar("Dewi Sartika", "sm", "green")} ${avatar("Nadia Putri", "sm", "blue")} ${avatar("Andi Wijaya", "sm", "amber")} <span class="chip">+24</span></div>
        </div>
        <div class="demo-surface demo-surface--white">
          <div class="demo-label">Role Chip</div>
          <div class="demo-row">${["Super Admin", "Akademik", "Marketing", "Keuangan", "Siswa", "Instruktur"].map((role) => `<span class="chip"><span class="chip__dot"></span>${role}</span>`).join("")}</div>
        </div>
      </div>
      <h3 class="ui-subhead">Program Card</h3>
      <div class="demo-grid-3">
        <article class="card card--interactive program-card">
          <div class="program-card__head"><span class="program-card__icon">${icon("grid", { size: 20 })}</span>${badge("Aktif", "success", true)}</div>
          <div><h3 class="program-card__title">Software Engineering</h3><p class="program-card__meta">12 bulan · 3 kelas · 72 siswa</p></div>
          <div><div class="program-card__stats"><span>Progress kurikulum</span><strong>68%</strong></div><div class="progress"><span class="progress__bar" style="width:68%"></span></div></div>
        </article>
        <article class="card card--interactive program-card">
          <div class="program-card__head"><span class="program-card__icon">${icon("chart", { size: 20 })}</span>${badge("Aktif", "success", true)}</div>
          <div><h3 class="program-card__title">Data &amp; Digital Analytics</h3><p class="program-card__meta">12 bulan · 2 kelas · 48 siswa</p></div>
          <div><div class="program-card__stats"><span>Progress kurikulum</span><strong>54%</strong></div><div class="progress"><span class="progress__bar" style="width:54%"></span></div></div>
        </article>
        <article class="card card--interactive program-card">
          <div class="program-card__head"><span class="program-card__icon">${icon("layers", { size: 20 })}</span>${badge("Persiapan", "warning", true)}</div>
          <div><h3 class="program-card__title">Cloud &amp; Network</h3><p class="program-card__meta">12 bulan · 1 kelas · 24 siswa</p></div>
          <div><div class="program-card__stats"><span>Progress kurikulum</span><strong>32%</strong></div><div class="progress"><span class="progress__bar" style="width:32%"></span></div></div>
        </article>
      </div>`,
  });
}

function tableSection() {
  const rows = [
    [
      `<div class="table-user">${avatar("Bagus Prakoso", "sm")}<div><strong>Bagus Prakoso</strong><small>bagus@nusantaratech.id</small></div></div>`,
      badge("Super Admin", "brand"),
      "Cabang Pusat",
      badge("Aktif", "success", true),
      "2 menit lalu",
      `<div class="table-actions">${iconButton({ iconName: "edit", label: "Edit Bagus", size: "sm" })}${iconButton({ iconName: "more-horizontal", label: "Aksi lain", size: "sm" })}</div>`,
    ],
    [
      `<div class="table-user">${avatar("Rizky Ananda", "sm", "green")}<div><strong>Rizky Ananda</strong><small>rizky@student.id</small></div></div>`,
      badge("Siswa", "info"),
      "Cabang Jakarta",
      badge("Aktif", "success", true),
      "1 jam lalu",
      `<div class="table-actions">${iconButton({ iconName: "edit", label: "Edit Rizky", size: "sm" })}${iconButton({ iconName: "more-horizontal", label: "Aksi lain", size: "sm" })}</div>`,
    ],
    [
      `<div class="table-user">${avatar("Dewi Sartika", "sm", "amber")}<div><strong>Dewi Sartika</strong><small>dewi@nusantaratech.id</small></div></div>`,
      badge("Instruktur", "warning"),
      "Cabang Bandung",
      badge("Cuti", "warning", true),
      "Kemarin",
      `<div class="table-actions">${iconButton({ iconName: "edit", label: "Edit Dewi", size: "sm" })}${iconButton({ iconName: "more-horizontal", label: "Aksi lain", size: "sm" })}</div>`,
    ],
    [
      `<div class="table-user">${avatar("Nadia Putri", "sm", "blue")}<div><strong>Nadia Putri</strong><small>nadia@nusantaratech.id</small></div></div>`,
      badge("Marketing", "neutral"),
      "Cabang Pusat",
      badge("Nonaktif", "danger", true),
      "3 hari lalu",
      `<div class="table-actions">${iconButton({ iconName: "edit", label: "Edit Nadia", size: "sm" })}${iconButton({ iconName: "more-horizontal", label: "Aksi lain", size: "sm" })}</div>`,
    ],
  ];

  return sectionCard({
    tag: "0.3",
    title: "Data Table",
    description: "Tabel dengan toolbar, status, aksi, dan pagination. Pada phase berikutnya data akan berasal dari repository localStorage.",
    body: `<div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(260px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari pengguna..." aria-label="Cari pengguna" />
          </div>
          ${button({ label: "Filter", variant: "secondary", size: "sm", iconName: "filter" })}
        </div>
        <div class="table-toolbar__group">
          ${button({ label: "Ekspor", variant: "secondary", size: "sm", iconName: "download" })}
          ${button({ label: "Tambah Pengguna", size: "sm", iconName: "plus", attrs: 'data-demo-action="Form tambah pengguna akan dibuat pada Phase 2."' })}
        </div>
      </div>
      ${dataTable({ columns: ["Pengguna", "Role", "Cabang", "Status", "Terakhir Aktif", "Aksi"], rows })}
      <div class="table-footer">
        <span>Menampilkan 1–4 dari 128 pengguna</span>
        <div class="pagination">
          <button class="page-btn" type="button" disabled>${icon("chevron-left", { size: 14 })}</button>
          <button class="page-btn is-active" type="button">1</button>
          <button class="page-btn" type="button">2</button>
          <button class="page-btn" type="button">3</button>
          <button class="page-btn" type="button">${icon("chevron-right", { size: 14 })}</button>
        </div>
      </div>`,
  });
}

function tabsSection() {
  return sectionCard({
    tag: "0.3",
    title: "Tabs & Feedback",
    description: "Gunakan tab untuk memecah konten yang masih satu konteks. Feedback harus spesifik dan memberi langkah berikutnya.",
    body: `
      ${tabs("demo-tabs", [
        {
          label: "Ringkasan",
          content: `<div class="demo-grid-2"><div class="demo-surface demo-surface--white"><div class="demo-label">Total Pengguna</div><strong style="font-family:var(--font-head);font-size:26px">1.248</strong><p class="text-soft text-sm" style="margin-top:4px">+12,4% dibanding bulan lalu</p></div><div class="demo-surface demo-surface--white"><div class="demo-label">Siswa Aktif</div><strong style="font-family:var(--font-head);font-size:26px">864</strong><p class="text-soft text-sm" style="margin-top:4px">+8,2% dibanding bulan lalu</p></div></div>`,
        },
        {
          label: "Aktivitas",
          content: `<div class="demo-stack"><div class="demo-surface demo-surface--white"><strong class="text-sm">Bagus Prakoso</strong><p class="text-soft text-sm">Menambahkan pengguna baru ke Cabang Jakarta.</p></div><div class="demo-surface demo-surface--white"><strong class="text-sm">Dewi Sartika</strong><p class="text-soft text-sm">Memperbarui nilai tugas kelas SE-2026-A.</p></div></div>`,
        },
        {
          label: "Pengaturan",
          content: `<div class="field"><label class="field__label" for="tab-setting">Nama Lembaga</label><input class="input" id="tab-setting" value="Nusantara Tech" /><span class="field__hint">Nama ini tampil di seluruh portal.</span></div>`,
        },
      ])}
      <h3 class="ui-subhead">Alerts</h3>
      <div class="demo-stack">
        ${alert({ variant: "success", title: "Data berhasil disimpan", message: "Perubahan pengguna sudah tersimpan di sistem." })}
        ${alert({ variant: "warning", title: "Pembayaran menunggu verifikasi", message: "Ada 3 bukti pembayaran yang perlu diperiksa." })}
        ${alert({ variant: "danger", title: "Akses ditolak", message: "Role Anda tidak memiliki permission untuk membuka halaman ini." })}
        ${alert({ variant: "info", title: "Phase 0.3", message: "Komponen masih memakai data demo. LocalStorage akan ditambahkan pada Phase 1." })}
      </div>
      <h3 class="ui-subhead">Empty, Loading &amp; Toast</h3>
      <div class="demo-grid-2">
        <div class="demo-surface demo-surface--white">${emptyState({ iconName: "users", title: "Belum ada pengguna", message: "Tambahkan pengguna pertama untuk mulai mengelola akses.", action: button({ label: "Tambah Pengguna", size: "sm", iconName: "plus" }) })}</div>
        <div class="demo-surface demo-surface--white">
          <div class="demo-stack">
            <div class="demo-row">${skeleton({ width: "36px", height: "36px", className: "skeleton--avatar" })}<div style="flex:1;display:grid;gap:6px">${skeleton({ width: "45%", className: "skeleton--title" })}${skeleton({ width: "70%", className: "skeleton--text" })}</div></div>
            ${skeleton({ width: "100%", className: "skeleton--text" })}
            ${skeleton({ width: "82%", className: "skeleton--text" })}
            <div class="demo-row" style="margin-top:6px">${button({ label: "Tampilkan Toast", variant: "secondary", size: "sm", iconName: "bell", attrs: 'data-toast="Toast berhasil ditampilkan."' })}<span class="spinner"></span></div>
          </div>
        </div>
      </div>`,
  });
}

function overlaySection() {
  return sectionCard({
    tag: "0.3",
    title: "Modal & Drawer",
    description: "Modal untuk keputusan singkat dan form kecil. Drawer untuk detail atau form yang lebih panjang tanpa meninggalkan halaman.",
    body: `<div class="demo-row">
        ${button({ label: "Buka Modal", variant: "primary", iconName: "external-link", attrs: 'data-modal-open="demo-modal"' })}
        ${button({ label: "Buka Drawer", variant: "secondary", iconName: "list", attrs: 'data-drawer-open="demo-drawer"' })}
      </div>

      <div class="overlay" id="demo-modal" hidden>
        <button class="overlay__backdrop" type="button" data-modal-close aria-label="Tutup dialog"></button>
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <div class="modal__header">
            <div><h2 class="modal__title" id="demo-modal-title">Tambah Pengguna</h2><p class="modal__desc">Buat akun baru dan tentukan role awalnya.</p></div>
            <button class="overlay__close" type="button" data-modal-close aria-label="Tutup">${icon("x", { size: 18 })}</button>
          </div>
          <div class="modal__body">
            <div class="form-grid form-grid--single">
              <div class="field"><label class="field__label" for="modal-name">Nama Lengkap</label><input class="input" id="modal-name" placeholder="Nama pengguna" /></div>
              <div class="field"><label class="field__label" for="modal-email">Email</label><input class="input" id="modal-email" type="email" placeholder="nama@nusantaratech.id" /></div>
              <div class="field"><label class="field__label" for="modal-role">Role</label><select class="select" id="modal-role"><option>Super Admin</option><option>Akademik</option><option>Marketing</option><option>Keuangan</option><option>Siswa</option><option>Instruktur</option></select></div>
            </div>
          </div>
          <div class="modal__footer">
            ${button({ label: "Batal", variant: "secondary", attrs: "data-modal-close" })}
            ${button({ label: "Simpan Pengguna", variant: "primary", iconName: "check", attrs: 'data-modal-close data-demo-action="Pengguna demo berhasil dibuat."' })}
          </div>
        </div>
      </div>

      <div class="overlay overlay--drawer" id="demo-drawer" hidden>
        <button class="overlay__backdrop" type="button" data-drawer-close aria-label="Tutup panel"></button>
        <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="demo-drawer-title">
          <div class="drawer__header">
            <div><h2 class="drawer__title" id="demo-drawer-title">Detail Pengguna</h2><p class="modal__desc">Informasi akun dan akses.</p></div>
            <button class="overlay__close" type="button" data-drawer-close aria-label="Tutup">${icon("x", { size: 18 })}</button>
          </div>
          <div class="drawer__body">
            <div class="demo-row">${avatar("Rizky Ananda", "xl", "green")}<div><h3 style="font-size:16px">Rizky Ananda</h3><p class="text-soft text-sm">rizky@student.id</p></div></div>
            <hr class="divider" />
            <div class="demo-stack">
              <div class="demo-row" style="justify-content:space-between"><span class="text-soft text-sm">Role</span>${badge("Siswa", "info")}</div>
              <div class="demo-row" style="justify-content:space-between"><span class="text-soft text-sm">Cabang</span><strong class="text-sm">Cabang Jakarta</strong></div>
              <div class="demo-row" style="justify-content:space-between"><span class="text-soft text-sm">Status</span>${badge("Aktif", "success", true)}</div>
              <div class="demo-row" style="justify-content:space-between"><span class="text-soft text-sm">Terakhir aktif</span><strong class="text-sm">1 jam lalu</strong></div>
            </div>
            <hr class="divider" />
            <div class="field"><label class="field__label" for="drawer-note">Catatan Internal</label><textarea class="textarea" id="drawer-note" placeholder="Tambahkan catatan..."></textarea></div>
          </div>
          <div class="drawer__footer">
            ${button({ label: "Tutup", variant: "secondary", attrs: "data-drawer-close" })}
            ${button({ label: "Simpan Catatan", variant: "primary", attrs: 'data-drawer-close data-demo-action="Catatan demo disimpan."' })}
          </div>
        </aside>
      </div>`,
  });
}

function layoutSection() {
  return sectionCard({
    id: "layout-preview",
    tag: "0.2",
    title: "Layout Preview",
    description: "Tiga layout dasar sudah tersedia. Gunakan tombol di bawah atau switcher di bagian bawah layar untuk melihat hasilnya.",
    body: `<div class="layout-preview-grid">
      <article class="layout-preview-card">
        <div class="layout-preview-card__art"><div class="mini-dashboard"><div class="mini-sidebar"><span></span><span></span><span></span><span></span></div><div class="mini-content"><div class="mini-line mini-line--accent"></div><div class="mini-cols"><div class="mini-line"></div><div class="mini-line"></div></div><div class="mini-line"></div><div class="mini-line mini-line--short"></div></div></div></div>
        <h3 class="layout-preview-card__title">Dashboard</h3>
        <p class="layout-preview-card__desc">Sidebar, topbar, dan area konten untuk seluruh role.</p>
        <div class="layout-preview-card__action">${button({ label: "Lihat Dashboard", variant: "secondary", size: "sm", attrs: 'data-layout="dashboard"' })}</div>
      </article>
      <article class="layout-preview-card">
        <div class="layout-preview-card__art"><div class="mini-auth"><div class="mini-auth__visual"></div><div class="mini-auth__panel"><div class="mini-auth__card"><span></span><span></span><span></span><span></span></div></div></div></div>
        <h3 class="layout-preview-card__title">Auth</h3>
        <p class="layout-preview-card__desc">Split screen untuk login, reset password, dan aktivasi.</p>
        <div class="layout-preview-card__action">${button({ label: "Lihat Auth", variant: "secondary", size: "sm", attrs: 'data-layout="auth"' })}</div>
      </article>
      <article class="layout-preview-card">
        <div class="layout-preview-card__art"><div class="mini-public"><div class="mini-public__header"><span></span><span></span><span></span><span></span></div><div class="mini-public__hero"><div class="mini-public__copy"><span></span><span></span><span></span><span></span></div><div class="mini-public__art"></div></div></div></div>
        <h3 class="layout-preview-card__title">Public</h3>
        <p class="layout-preview-card__desc">Header, hero, program, dan footer untuk halaman publik.</p>
        <div class="layout-preview-card__action">${button({ label: "Lihat Public", variant: "secondary", size: "sm", attrs: 'data-layout="public"' })}</div>
      </article>
    </div>`,
  });
}

export function renderUiKitPage() {
  return `${pageHeader({
    eyebrow: "Phase 0 · UI Foundation",
    title: "UI Kit & Design System",
    description: "Fondasi visual Academic OS Nusantara Tech. Semua komponen di bawah akan dipakai ulang di seluruh modul role pada phase berikutnya.",
    actions: `
      ${button({ label: "Lihat Layout", variant: "secondary", iconName: "layers", attrs: 'data-scroll-to="layout-preview"' })}
      ${button({ label: "Tambah Komponen", variant: "primary", iconName: "plus", attrs: 'data-demo-action="Komponen baru akan dibuat pada phase berikutnya."' })}
    `,
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({ label: "Total Pengguna", value: "1.248", iconName: "users", trend: "+12,4%", direction: "up", helper: "Dibanding bulan lalu" })}
      ${statCard({ label: "Siswa Aktif", value: "864", iconName: "graduation", trend: "+8,2%", direction: "up", helper: "6 program berjalan" })}
      ${statCard({ label: "Kelas Berjalan", value: "18", iconName: "book", trend: "+3", direction: "up", helper: "Semester ganjil 2026" })}
      ${statCard({ label: "Pembayaran Terverifikasi", value: "Rp 248,5 jt", iconName: "wallet", trend: "+18,6%", direction: "up", helper: "Bulan ini" })}
    </section>
    ${tokensSection()}
    ${buttonsSection()}
    ${formsSection()}
    ${dataDisplaySection()}
    ${tableSection()}
    ${tabsSection()}
    ${overlaySection()}
    ${layoutSection()}
    ${alert({ variant: "info", title: "Batasan Phase 0.3", message: "Seluruh data pada halaman ini masih statis. Phase 1 akan menambahkan localStorage, seed data, autentikasi demo, dan RBAC." })}
  </div>`;
}
