import { icon } from "../../../components/common/icons.js";
import {
  avatar,
  badge,
  emptyState,
  escapeHtml,
  pageHeader,
  statCard,
} from "../../../components/common/ui.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  listLeads,
} from "../../../../services/marketing/lead-service.js";

const SOURCE_LABEL = Object.fromEntries(
  LEAD_SOURCES.map((source) => [source.value, source.label])
);

const STAGE_HINTS = {
  new: "Belum dihubungi",
  contacted: "Sudah dihubungi",
  follow_up: "Sedang ditindaklanjuti",
  registered: "Sudah mendaftar",
  enrolled: "Menjadi siswa",
  lost: "Tidak lanjut",
};

function todayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function sortForStage(a, b) {
  if (a.nextFollowUpAt && b.nextFollowUpAt) {
    return a.nextFollowUpAt.localeCompare(b.nextFollowUpAt);
  }
  if (a.nextFollowUpAt) return -1;
  if (b.nextFollowUpAt) return 1;
  return b.createdAt.localeCompare(a.createdAt);
}

function leadCard(lead, canManage) {
  const overdue =
    lead.nextFollowUpAt &&
    !["enrolled", "lost"].includes(lead.status) &&
    new Date(lead.nextFollowUpAt).getTime() < todayStart();

  const source = SOURCE_LABEL[lead.source] || "Lainnya";

  return `<article class="pipeline-card">
    <div class="pipeline-card__head">
      ${avatar(lead.name, "sm")}
      <div>
        <strong class="pipeline-card__name">${escapeHtml(lead.name)}</strong>
        <small class="pipeline-card__phone">${escapeHtml(lead.phone)}</small>
      </div>
    </div>
    <div class="pipeline-card__meta">
      <span>${icon("book", { size: 13 })} ${escapeHtml(lead.programName)}</span>
      <span>${icon("building", { size: 13 })} ${escapeHtml(lead.branchName)}</span>
    </div>
    <div class="pipeline-card__tags">
      <span class="code-pill">${escapeHtml(source)}</span>
      ${
        lead.followUpCount
          ? `<span class="pipeline-card__history">${lead.followUpCount} follow-up</span>`
          : ""
      }
    </div>
    <div class="pipeline-card__footer">
      <span class="pipeline-card__due${overdue ? " is-overdue" : ""}">
        ${icon("calendar", { size: 13 })}
        ${
          lead.nextFollowUpAt
            ? formatDate(lead.nextFollowUpAt)
            : "Tanpa jadwal"
        }${overdue ? " · terlambat" : ""}
      </span>
      ${
        canManage
          ? `<select class="select pipeline-card__move" aria-label="Pindahkan ${escapeHtml(
              lead.name
            )} ke tahap lain" data-pipeline-move data-id="${lead.id}">
              ${LEAD_STATUSES.map(
                (status) =>
                  `<option value="${status.value}"${
                    status.value === lead.status ? " selected" : ""
                  }>${status.label}</option>`
              ).join("")}
            </select>`
          : ""
      }
    </div>
  </article>`;
}

function column(status, leads, canManage) {
  return `<section class="pipeline-column" role="listitem" data-column-status="${status.value}">
    <header class="pipeline-column__head">
      ${badge(status.label, status.variant, true)}
      <span class="pipeline-column__count">${leads.length}</span>
    </header>
    <p class="pipeline-column__desc">${STAGE_HINTS[status.value] || ""}</p>
    <div class="pipeline-column__list">
      ${
        leads.length
          ? leads.map((lead) => leadCard(lead, canManage)).join("")
          : `<p class="pipeline-column__empty">Belum ada lead</p>`
      }
    </div>
  </section>`;
}

export function renderPipelinePage({ user }) {
  const leads = listLeads();
  const canManage = hasPermission(user, "leads.manage");

  const activeCount = leads.filter(
    (lead) => !["enrolled", "lost"].includes(lead.status)
  ).length;
  const registeredCount = leads.filter((lead) =>
    ["registered", "enrolled"].includes(lead.status)
  ).length;
  const enrolledCount = leads.filter((lead) => lead.status === "enrolled").length;
  const conversionRate = leads.length
    ? Math.round((enrolledCount / leads.length) * 100)
    : 0;

  const columns = LEAD_STATUSES.map((status) =>
    column(
      status,
      leads
        .filter((lead) => lead.status === status.value)
        .sort(sortForStage),
      canManage
    )
  ).join("");

  return `${pageHeader({
    eyebrow: "Marketing / Pipeline",
    title: "Sales Pipeline",
    description: `${leads.length} lead dalam pipeline, ${activeCount} masih aktif. Pantau pergerakan calon siswa dari kontak awal sampai terkonversi.`,
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Lead",
        value: leads.length,
        iconName: "users",
        helper: `${activeCount} masih aktif`,
      })}
      ${statCard({
        label: "Lead Aktif",
        value: activeCount,
        iconName: "activity",
        helper: "Belum terkonversi atau gugur",
      })}
      ${statCard({
        label: "Mendaftar",
        value: registeredCount,
        iconName: "file-text",
        helper: "Mendaftar atau terkonversi",
      })}
      ${statCard({
        label: "Tingkat Konversi",
        value: `${conversionRate}%`,
        iconName: "chart",
        helper: `${enrolledCount} lead menjadi siswa`,
      })}
    </section>

    <div class="pipeline-board__hint">
      ${icon("info", { size: 16 })}
      <span>${
        canManage
          ? "Gunakan menu pada kartu untuk memindahkan lead ke tahap lain."
          : "Anda dapat melihat posisi lead di setiap tahap pipeline."
      }</span>
    </div>

    ${
      leads.length
        ? `<div class="pipeline-board" role="list" aria-label="Pipeline lead">${columns}</div>`
        : emptyState({
            iconName: "chart",
            title: "Pipeline masih kosong",
            message:
              "Tambahkan lead terlebih dahulu agar posisinya bisa dipantau di papan pipeline.",
          })
    }
  </div>`;
}
