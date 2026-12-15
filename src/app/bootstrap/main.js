import "../../styles/main.css";

import { ensureSeeded, resetDb } from "../../core/database/database.js";
import { getCurrentUser, logout } from "../../services/auth/auth-service.js";
import { hasPermission } from "../../core/rbac/rbac.js";
import {
  getCurrentPath,
  navigate,
  onRouteChange,
} from "../../core/router/router.js";
import { buildNavigation } from "../../config/navigation.js";
import { icon } from "../../views/components/common/icons.js";
import { escapeHtml } from "../../views/components/common/ui.js";
import {
  populateForm,
  resetForm,
  showFormError,
} from "../../views/components/forms/form-controls.js";
import { renderDashboardLayout } from "../../views/layouts/dashboard-layout.js";
import { renderAuthLayout } from "../../views/layouts/auth-layout.js";
import { renderLoginPage } from "../../views/pages/auth/login/login-page.js";
import { renderDashboardPage } from "../../views/pages/shared/dashboard-page.js";
import { renderUsersPage } from "../../views/pages/super-admin/users/users-page.js";
import { renderRolesPage } from "../../views/pages/super-admin/roles/roles-page.js";
import { renderBranchesPage } from "../../views/pages/super-admin/branches/branches-page.js";
import { renderActivityPage } from "../../views/pages/super-admin/audit-logs/audit-logs-page.js";
import { renderProgramsPage } from "../../views/pages/akademik/programs/programs-page.js";
import { renderAcademicYearsPage } from "../../views/pages/akademik/academic-year/academic-year-page.js";
import { renderStudentsPage } from "../../views/pages/akademik/students/students-page.js";
import { renderCohortsPage } from "../../views/pages/akademik/cohorts/cohorts-page.js";
import { renderClassesPage } from "../../views/pages/akademik/classes/classes-page.js";
import { renderSchedulesPage } from "../../views/pages/akademik/schedules/schedules-page.js";
import { renderLeadsPage } from "../../views/pages/marketing/leads/leads-page.js";
import { renderFollowUpsPage } from "../../views/pages/marketing/follow-ups/follow-ups-page.js";
import { renderPipelinePage } from "../../views/pages/marketing/pipeline/pipeline-page.js";
import { renderRegistrationsPage } from "../../views/pages/marketing/registrations/registrations-page.js";
import { renderBillingPage } from "../../views/pages/keuangan/billing/billing-page.js";
import { renderUiKitPage } from "../../views/pages/ui-kit/ui-kit-page.js";
import { renderForbiddenPage } from "../../views/pages/errors/403/forbidden-page.js";
import { renderNotFoundPage } from "../../views/pages/errors/404/not-found-page.js";

import { loginController } from "../../controllers/auth/login-controller.js";
import { userController } from "../../controllers/super-admin/user-controller.js";
import { roleController } from "../../controllers/super-admin/role-controller.js";
import { branchController } from "../../controllers/super-admin/branch-controller.js";
import { programController } from "../../controllers/akademik/program-controller.js";
import { academicYearController } from "../../controllers/akademik/academic-year-controller.js";
import { studentController } from "../../controllers/akademik/student-controller.js";
import { cohortController } from "../../controllers/akademik/cohort-controller.js";
import { classController } from "../../controllers/akademik/class-controller.js";
import { scheduleController } from "../../controllers/akademik/schedule-controller.js";
import { leadController } from "../../controllers/marketing/lead-controller.js";
import { followUpController } from "../../controllers/marketing/follow-up-controller.js";
import { pipelineController } from "../../controllers/marketing/pipeline-controller.js";
import { registrationController } from "../../controllers/marketing/registration-controller.js";
import { billingController } from "../../controllers/keuangan/billing-controller.js";
import { getLead } from "../../services/marketing/lead-service.js";
import { listAcademicYears } from "../../services/academic/academic-year-service.js";

const appEl = document.getElementById("app");
const toastRoot = document.getElementById("toast-root");

const PAGES = {
  dashboard: {
    permission: "dashboard.view",
    navId: "dashboard",
    title: "Dashboard",
    breadcrumb: "Workspace / Dashboard",
    render: renderDashboardPage,
  },
  users: {
    permission: "users.view",
    navId: "users",
    title: "Manajemen Pengguna",
    breadcrumb: "Sistem / Pengguna",
    render: renderUsersPage,
    controller: userController,
  },
  roles: {
    permission: "roles.view",
    navId: "roles",
    title: "Role & Permission",
    breadcrumb: "Sistem / Role & Permission",
    render: renderRolesPage,
    controller: roleController,
  },
  branches: {
    permission: "branches.view",
    navId: "branches",
    title: "Manajemen Cabang",
    breadcrumb: "Sistem / Cabang",
    render: renderBranchesPage,
    controller: branchController,
  },
  activity: {
    permission: "activity.view",
    navId: "activity",
    title: "Activity Log",
    breadcrumb: "Sistem / Activity Log",
    render: renderActivityPage,
  },
  programs: {
    permission: "programs.view",
    navId: "programs",
    title: "Program Studi",
    breadcrumb: "Akademik / Program Studi",
    render: renderProgramsPage,
    controller: programController,
  },
  "academic-years": {
    permission: "academic-years.view",
    navId: "academic-years",
    title: "Tahun Akademik",
    breadcrumb: "Akademik / Tahun Akademik",
    render: renderAcademicYearsPage,
    controller: academicYearController,
  },
  students: {
    permission: "students.view",
    navId: "students",
    title: "Data Siswa",
    breadcrumb: "Akademik / Data Siswa",
    render: renderStudentsPage,
    controller: studentController,
  },
  cohorts: {
    permission: "cohorts.view",
    navId: "cohorts",
    title: "Angkatan",
    breadcrumb: "Akademik / Angkatan",
    render: renderCohortsPage,
    controller: cohortController,
  },
  classes: {
    permission: "classes.view",
    navId: "classes",
    title: "Kelas",
    breadcrumb: "Akademik / Kelas",
    render: renderClassesPage,
    controller: classController,
  },
  schedules: {
    permission: "schedules.view",
    navId: "schedules",
    title: "Jadwal Pembelajaran",
    breadcrumb: "Akademik / Jadwal",
    render: renderSchedulesPage,
    controller: scheduleController,
  },
  leads: {
    permission: "leads.view",
    navId: "leads",
    title: "Lead Management",
    breadcrumb: "Marketing / Lead",
    render: renderLeadsPage,
    controller: leadController,
  },
  followups: {
    permission: "followups.view",
    navId: "followups",
    title: "Follow-up Management",
    breadcrumb: "Marketing / Follow-up",
    render: renderFollowUpsPage,
    controller: followUpController,
  },
  pipeline: {
    permission: "pipeline.view",
    navId: "pipeline",
    title: "Sales Pipeline",
    breadcrumb: "Marketing / Pipeline",
    render: renderPipelinePage,
    controller: pipelineController,
  },
  registrations: {
    permission: "registrations.view",
    navId: "registrations",
    title: "Pendaftaran & Admission",
    breadcrumb: "Marketing / Pendaftaran",
    render: renderRegistrationsPage,
    controller: registrationController,
  },
  billing: {
    permission: "billing.view",
    navId: "billing",
    title: "Tagihan Siswa",
    breadcrumb: "Keuangan / Tagihan",
    render: renderBillingPage,
    controller: billingController,
  },
  "ui-kit": {
    permission: "settings.view",
    navId: "ui-kit",
    title: "UI Kit & Design System",
    breadcrumb: "Sistem / UI Kit",
    render: () => renderUiKitPage(),
  },
};

const FORM_CONTROLLERS = {
  login: loginController,
  user: userController,
  branch: branchController,
  program: programController,
  "academic-year": academicYearController,
  student: studentController,
  cohort: cohortController,
  class: classController,
  schedule: scheduleController,
  lead: leadController,
  "follow-up": followUpController,
  registration: registrationController,
  "registration-reject": registrationController,
  billing: billingController,
  "billing-payment": billingController,
  "role-permissions": roleController,
};

const ENTITY_CONTROLLERS = {
  user: userController,
  branch: branchController,
  program: programController,
  "academic-year": academicYearController,
  student: studentController,
  cohort: cohortController,
  class: classController,
  schedule: scheduleController,
  lead: leadController,
  "follow-up": followUpController,
  registration: registrationController,
  billing: billingController,
  role: roleController,
};

const state = {
  loginError: "",
  loginEmail: "",
};

let currentContext = { user: null, navigation: [], routeId: null };

/* Overlays & toast ------------------------------------------------ */
function closeAllOverlays() {
  document.querySelectorAll(".overlay.is-open").forEach((overlay) => {
    overlay.classList.remove("is-open");
    overlay.setAttribute("hidden", "");
  });
  document.body.classList.remove("has-overlay");
}

function openOverlay(overlayOrId) {
  const overlay =
    typeof overlayOrId === "string"
      ? document.getElementById(overlayOrId)
      : overlayOrId;
  if (!overlay) return null;

  overlay.removeAttribute("hidden");
  void overlay.offsetWidth;
  overlay.classList.add("is-open");
  document.body.classList.add("has-overlay");

  const focusable = overlay.querySelector(
    "input:not([type=hidden]), select, textarea, button:not(.overlay__backdrop)"
  );
  if (focusable) focusable.focus({ preventScroll: true });
  return overlay;
}

let toastTimer = null;
function showToast(message, variant = "success") {
  if (!toastRoot || !message) return;
  const icons = { success: "check-circle", danger: "alert-circle", info: "info" };
  toastRoot.innerHTML = `<div class="toast toast--${variant}">
    <span class="toast__icon">${icon(icons[variant] || icons.info, { size: 17 })}</span>
    <span>${escapeHtml(message)}</span>
  </div>`;

  const toast = toastRoot.firstElementChild;
  requestAnimationFrame(() => toast.classList.add("is-visible"));

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => {
      if (toastRoot.firstElementChild === toast) toastRoot.innerHTML = "";
    }, 260);
  }, 3200);
}

function confirmDialog({
  title,
  message,
  confirmLabel = "Hapus",
  variant = "danger",
} = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.className = "overlay is-open";
    overlay.setAttribute("data-confirm", "");
    overlay.innerHTML = `<button class="overlay__backdrop" type="button" data-confirm-cancel aria-label="Batal"></button>
      <div class="modal modal--sm" role="alertdialog" aria-modal="true">
        <div class="modal__header"><h2 class="modal__title">${escapeHtml(title)}</h2></div>
        <div class="modal__body"><p class="text-soft text-sm">${escapeHtml(message)}</p></div>
        <div class="modal__footer">
          <button class="btn btn--secondary" type="button" data-confirm-cancel>Batal</button>
          <button class="btn btn--${variant}" type="button" data-confirm-ok>${escapeHtml(confirmLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("has-overlay");

    const finish = (value) => {
      overlay.remove();
      if (!document.querySelector(".overlay.is-open")) {
        document.body.classList.remove("has-overlay");
      }
      resolve(value);
    };

    overlay.querySelectorAll("[data-confirm-cancel]").forEach((el) => {
      el.addEventListener("click", () => finish(false));
    });
    overlay.querySelector("[data-confirm-ok]").addEventListener("click", () => {
      finish(true);
    });

    const onKey = (event) => {
      if (event.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        finish(false);
      }
    };
    document.addEventListener("keydown", onKey);
  });
}

function openEntityModal(controller, id) {
  const form = appEl.querySelector(`form[data-form="${controller.form}"]`);
  if (!form) return;
  const overlay = form.closest(".overlay");
  if (!overlay) return;

  const titleEl = overlay.querySelector("[data-modal-title]");
  const idInput = form.querySelector('[name="id"]');

  if (id) {
    const entity = controller.getEntity(id);
    if (!entity) {
      showToast("Data tidak ditemukan.", "danger");
      return;
    }
    resetForm(form);
    populateForm(form, entity);
    if (idInput) idInput.value = id;
    if (titleEl) {
      titleEl.textContent =
        controller.editTitle?.(entity) || `Edit ${controller.singular}`;
    }
  } else {
    resetForm(form);
    if (idInput) idInput.value = "";
    if (titleEl) {
      titleEl.textContent =
        controller.createTitle || `Tambah ${controller.singular}`;
    }
  }

  openOverlay(overlay);
}

function openFollowUpForLead(leadId) {
  const lead = getLead(leadId);
  const controller = ENTITY_CONTROLLERS["follow-up"];
  if (!lead || !controller) return;

  openEntityModal(controller, null);

  const form = appEl.querySelector('form[data-form="follow-up"]');
  if (!form) return;

  const setValue = (name, value) => {
    const input = form.querySelector(`[name="${name}"]`);
    if (input && value) input.value = value;
  };

  setValue("leadId", lead.id);
  setValue("contactedAt", new Date().toISOString().slice(0, 10));
  setValue("statusAfter", lead.status);
  setValue("nextFollowUpAt", lead.nextFollowUpAt);

  const titleEl = form
    .closest(".overlay")
    ?.querySelector("[data-modal-title]");
  if (titleEl) titleEl.textContent = `Catat Follow-up — ${lead.name}`;
}

function openRegistrationForm(lead = null) {
  const controller = ENTITY_CONTROLLERS.registration;
  if (!controller) return;

  openEntityModal(controller, null);

  const form = appEl.querySelector('form[data-form="registration"]');
  if (!form) return;

  const setValue = (name, value) => {
    const input = form.querySelector(`[name="${name}"]`);
    if (input && value) input.value = value;
  };

  const currentYear = listAcademicYears().find((year) => year.isCurrent);
  if (currentYear) setValue("academicYearId", currentYear.id);
  setValue("submittedAt", new Date().toISOString().slice(0, 10));

  if (lead) {
    setValue("leadId", lead.id);
    setValue("name", lead.name);
    setValue("phone", lead.phone);
    setValue("email", lead.email);
    setValue("branchId", lead.branchId);
    setValue("programId", lead.programId);

    const titleEl = form
      .closest(".overlay")
      ?.querySelector("[data-modal-title]");
    if (titleEl) titleEl.textContent = `Pendaftaran Baru — ${lead.name}`;
  } else {
    const titleEl = form
      .closest(".overlay")
      ?.querySelector("[data-modal-title]");
    if (titleEl) titleEl.textContent = "Pendaftaran Baru";
  }
}

function openRegistrationForLead(leadId) {
  const lead = getLead(leadId);
  if (!lead) {
    showToast("Lead tidak ditemukan.", "danger");
    return;
  }
  openRegistrationForm(lead);
}

function openRejectForRegistration(id) {
  const controller = ENTITY_CONTROLLERS.registration;
  const registration = controller?.getEntity(id);
  const overlay = document.getElementById("registration-reject-modal");
  if (!registration || !overlay) return;

  const form = overlay.querySelector('form[data-form="registration-reject"]');
  if (!form) return;

  resetForm(form);
  const idInput = form.querySelector('[name="id"]');
  if (idInput) idInput.value = id;

  const titleEl = overlay.querySelector("[data-modal-title]");
  if (titleEl) {
    titleEl.textContent = `Tolak Pendaftaran — ${registration.name}`;
  }

  openOverlay(overlay);
}

function openPaymentForBilling(id) {
  const controller = ENTITY_CONTROLLERS.billing;
  const billing = controller?.getEntity(id);
  const overlay = document.getElementById("billing-payment-modal");
  if (!billing || !overlay) return;

  const form = overlay.querySelector('form[data-form="billing-payment"]');
  if (!form) return;

  resetForm(form);
  const idInput = form.querySelector('[name="id"]');
  if (idInput) idInput.value = id;

  const amountInput = form.querySelector('[name="paymentAmount"]');
  if (amountInput) {
    amountInput.value = String(Math.max(billing.balance || 0, 0));
    amountInput.max = String(Math.max(billing.balance || 0, 0));
  }

  const titleEl = overlay.querySelector("[data-modal-title]");
  if (titleEl) titleEl.textContent = `Catat Pembayaran — ${billing.code}`;

  openOverlay(overlay);
}

/* Sidebar --------------------------------------------------------- */
function syncSidebarState() {
  const layout = document.querySelector(".dashboard-layout");
  if (!layout) return;
  const isOpen = layout.classList.contains("is-sidebar-open");
  document.querySelectorAll("[data-sidebar-toggle]").forEach((el) => {
    el.setAttribute("aria-expanded", String(isOpen));
  });
}

function toggleSidebar(force) {
  const layout = document.querySelector(".dashboard-layout");
  if (!layout) return;
  const next =
    typeof force === "boolean"
      ? force
      : !layout.classList.contains("is-sidebar-open");
  layout.classList.toggle("is-sidebar-open", next);
  syncSidebarState();
}

/* Rendering ------------------------------------------------------- */
function renderLogin() {
  appEl.innerHTML = renderAuthLayout({
    content: renderLoginPage({ error: state.loginError, email: state.loginEmail }),
  });
  document.title = "Masuk — Academic OS";
  state.loginError = "";
  state.loginEmail = "";
  document.body.classList.remove("has-overlay");
}

function renderApp() {
  ensureSeeded();
  const path = getCurrentPath();
  const user = getCurrentUser();

  if (path === "login") {
    if (user) {
      navigate("dashboard");
      return;
    }
    renderLogin();
    return;
  }

  if (!user) {
    navigate("login");
    return;
  }

  const navigation = buildNavigation(user);
  const definition = PAGES[path];
  currentContext = {
    user,
    navigation,
    routeId: path,
    controller: definition?.controller || null,
  };

  let content;
  let activeNav = definition?.navId || "";
  let title = definition?.title || "";
  let breadcrumb = definition?.breadcrumb || "";

  if (!definition) {
    content = renderNotFoundPage();
    title = "Halaman Tidak Ditemukan";
    breadcrumb = "Workspace / 404";
  } else if (!hasPermission(user, definition.permission)) {
    content = renderForbiddenPage({ permission: definition.permission });
  } else {
    content = definition.render({ user, navigation, routeId: path });
  }

  appEl.innerHTML = renderDashboardLayout({
    content,
    user,
    navigation,
    activeNav,
    title,
    breadcrumb,
  });
  document.title = `${title} — Academic OS`;
  document.body.classList.remove("has-overlay");
  syncSidebarState();
}

/* Auth & demo actions --------------------------------------------- */
async function handleLogout() {
  logout();
  navigate("login");
  showToast("Anda telah keluar dari portal.", "info");
}

async function handleResetDemo() {
  const confirmed = await confirmDialog({
    title: "Reset data demo?",
    message:
      "Seluruh perubahan pada localStorage akan dihapus dan data awal akan dimuat ulang. Anda akan keluar dari sesi ini.",
    confirmLabel: "Reset Data",
  });
  if (!confirmed) return;

  resetDb();
  logout();
  navigate("login");
  showToast("Data demo berhasil direset ke kondisi awal.", "info");
}

async function applyAction(action, entity, id, element) {
  if (action === "logout") {
    await handleLogout();
    return;
  }
  if (action === "reset-demo") {
    await handleResetDemo();
    return;
  }

  if (action === "follow-up" && entity === "lead") {
    openFollowUpForLead(id);
    return;
  }

  if (action === "register" && entity === "lead") {
    openRegistrationForLead(id);
    return;
  }

  const controller = ENTITY_CONTROLLERS[entity];
  if (!controller) return;

  if (entity === "registration" && action === "create") {
    openRegistrationForm();
    return;
  }

  if (entity === "registration" && action === "reject") {
    openRejectForRegistration(id);
    return;
  }

  if (entity === "billing" && action === "record-payment") {
    openPaymentForBilling(id);
    return;
  }

  if (action === "create" || action === "edit") {
    openEntityModal(controller, action === "edit" ? id : null);
    return;
  }

  const handler = controller.actions?.[action];
  if (!handler) return;

  const confirmation = controller.confirmations?.[action];
  if (confirmation) {
    const confirmed = await confirmDialog(confirmation);
    if (!confirmed) return;
  }

  if (action === "delete") {
    const label =
      element?.getAttribute("data-label") || "data ini";
    const confirmed = await confirmDialog({
      title: "Hapus data?",
      message: `Tindakan ini akan menghapus ${label} secara permanen.`,
      confirmLabel: "Hapus",
    });
    if (!confirmed) return;
  }

  try {
    const result = await handler(id, currentContext);
    renderApp();
    if (result?.message) showToast(result.message);
  } catch (error) {
    showToast(error.message, "danger");
  }
}

function togglePassword(button) {
  const group = button.closest(".input-group");
  const input = group?.querySelector("input");
  if (!input) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.setAttribute(
    "aria-label",
    show ? "Sembunyikan password" : "Tampilkan password"
  );
  button.innerHTML = icon(show ? "lock" : "eye", { size: 16 });
}

async function copyColor(value) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(`Warna ${value} disalin ke clipboard.`);
  } catch {
    showToast(`Warna: ${value}`, "info");
  }
}

function onTab(target) {
  const id = target.getAttribute("data-tab");
  const group = target.closest("[data-tabs]");
  if (!id || !group) return;

  group.querySelectorAll("[data-tab]").forEach((tab) => {
    const active = tab.getAttribute("data-tab") === id;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  group.querySelectorAll("[data-tab-panel]").forEach((panel) => {
    const active = panel.getAttribute("data-tab-panel") === id;
    panel.toggleAttribute("hidden", !active);
  });
}

function fillDemoLogin(button) {
  const form = appEl.querySelector('form[data-form="login"]');
  if (!form) return;
  const email = form.querySelector('[name="email"]');
  const password = form.querySelector('[name="password"]');
  if (email) email.value = button.getAttribute("data-demo-login") || "";
  if (password) password.value = button.getAttribute("data-demo-password") || "";
  form.querySelector('[name="password"]')?.focus();
}

/* Global events --------------------------------------------------- */
document.addEventListener("click", (event) => {
  const target = event.target.closest(
    "[data-action],[data-modal-open],[data-modal-close],[data-drawer-open],[data-drawer-close],[data-sidebar-toggle],[data-sidebar-close],[data-tab],[data-toast],[data-demo-action],[data-nav-soon],[data-password-toggle],[data-copy-color],[data-scroll-to],[data-demo-login],[data-layout]"
  );
  if (!target || target.closest("[data-confirm]")) return;

  if (target.hasAttribute("data-action")) {
    event.preventDefault();
    applyAction(
      target.getAttribute("data-action"),
      target.getAttribute("data-entity"),
      target.getAttribute("data-id"),
      target
    );
    return;
  }

  if (target.hasAttribute("data-demo-login")) {
    event.preventDefault();
    fillDemoLogin(target);
    return;
  }

  if (target.hasAttribute("data-sidebar-toggle")) {
    toggleSidebar();
    return;
  }

  if (target.hasAttribute("data-sidebar-close")) {
    toggleSidebar(false);
    return;
  }

  if (target.hasAttribute("data-modal-open")) {
    openOverlay(target.getAttribute("data-modal-open"));
    return;
  }

  if (target.hasAttribute("data-drawer-open")) {
    openOverlay(target.getAttribute("data-drawer-open"));
    return;
  }

  if (target.hasAttribute("data-modal-close") || target.hasAttribute("data-drawer-close")) {
    closeAllOverlays();
    if (target.hasAttribute("data-demo-action")) {
      showToast(target.getAttribute("data-demo-action"));
    }
    return;
  }

  if (target.hasAttribute("data-tab")) {
    onTab(target);
    return;
  }

  if (target.hasAttribute("data-password-toggle")) {
    togglePassword(target);
    return;
  }

  if (target.hasAttribute("data-copy-color")) {
    copyColor(target.getAttribute("data-copy-color"));
    return;
  }

  if (target.hasAttribute("data-scroll-to")) {
    const section = document.getElementById(target.getAttribute("data-scroll-to"));
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  if (target.hasAttribute("data-layout")) {
    const layout = target.getAttribute("data-layout");
    if (layout === "dashboard") {
      navigate("dashboard");
    } else {
      showToast(
        `Preview layout ${layout} dapat dilihat pada phase berikutnya.`,
        "info"
      );
    }
    return;
  }

  if (target.hasAttribute("data-toast")) {
    showToast(target.getAttribute("data-toast"), "info");
    return;
  }

  if (target.hasAttribute("data-nav-soon")) {
    showToast(target.getAttribute("data-nav-soon"), "info");
    return;
  }

  if (target.hasAttribute("data-demo-action")) {
    showToast(target.getAttribute("data-demo-action"));
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();

  const controller = FORM_CONTROLLERS[form.dataset.form];
  if (!controller) return;

  const id = form.querySelector('[name="id"]')?.value?.trim() || null;
  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const result = await controller.submit(new FormData(form), id, currentContext);

    if (result?.ok === false) {
      if (controller.form === "login") {
        state.loginError = result.message;
        state.loginEmail = result.email || "";
        renderApp();
      } else {
        showFormError(form, result.message);
      }
      return;
    }

    closeAllOverlays();
    if (result?.redirect) {
      navigate(result.redirect);
      showToast(result.message || "Berhasil.");
    } else {
      renderApp();
      showToast(result?.message || "Data berhasil disimpan.");
    }
  } catch (error) {
    if (controller.form === "login") {
      state.loginError = error.message;
      renderApp();
    } else {
      showFormError(form, error.message);
    }
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

function applyTableFilters() {
  const search = document.querySelector("[data-table-filter]");
  const status = document.querySelector("[data-table-status-filter]");
  const channel = document.querySelector("[data-table-channel-filter]");
  const day = document.querySelector("[data-table-day-filter]");
  const query = search?.value.trim().toLowerCase() || "";
  const statusValue = status?.value || "";
  const channelValue = channel?.value || "";
  const dayValue = day?.value || "";

  document.querySelectorAll("[data-row]").forEach((row) => {
    const matchesQuery =
      !query || row.textContent.toLowerCase().includes(query);
    const matchesStatus =
      !statusValue || row.getAttribute("data-status") === statusValue;
    const matchesChannel =
      !channelValue || row.getAttribute("data-channel") === channelValue;
    const matchesDay =
      !dayValue || Number(row.getAttribute("data-day")) === Number(dayValue);
    row.hidden = !(
      matchesQuery &&
      matchesStatus &&
      matchesChannel &&
      matchesDay
    );
  });
}

document.addEventListener("input", (event) => {
  if (event.target.closest("[data-table-filter]")) applyTableFilters();
});

document.addEventListener("change", (event) => {
  if (
    event.target.closest("[data-table-status-filter]") ||
    event.target.closest("[data-table-channel-filter]") ||
    event.target.closest("[data-table-day-filter]")
  ) {
    applyTableFilters();
  }
});

document.addEventListener("change", async (event) => {
  const select = event.target.closest("[data-pipeline-move]");
  if (!select) return;

  try {
    const result = await pipelineController.actions.move(
      select.getAttribute("data-id"),
      currentContext,
      select
    );
    renderApp();
    if (result?.message) showToast(result.message);
  } catch (error) {
    showToast(error.message, "danger");
    renderApp();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  document
    .querySelectorAll(".overlay.is-open:not([data-confirm])")
    .forEach((overlay) => {
      overlay.classList.remove("is-open");
      overlay.setAttribute("hidden", "");
    });
  document.body.classList.remove("has-overlay");
  toggleSidebar(false);
});

onRouteChange(renderApp);
renderApp();
