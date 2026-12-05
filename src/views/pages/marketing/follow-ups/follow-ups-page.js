import { icon } from "../../../components/common/icons.js";
import {
  badge,
  button,
  emptyState,
  escapeHtml,
  iconButton,
  pageHeader,
  statCard,
} from "../../../components/common/ui.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  FOLLOW_UP_CHANNELS,
  listFollowUps,
} from "../../../../services/marketing/follow-up-service.js";
import {
  LEAD_STATUSES,
  listLeads,
} from "../../../../services/marketing/lead-service.js";
import { followUpModal } from "./follow-up-form.js";

const STATUS_META = Object.fromEntries(
  LEAD_STATUSES.map((status) => [status.value, status])
);
const CHANNEL_LABEL = Object.fromEntries(
  FOLLOW_UP_CHANNELS.map((channel) => [channel.value, channel.label])
);

function todayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function row(followUp, canManage) {
  const status = STATUS_META[followUp.leadStatus] || STATUS_META.new;
  return `<tr data-row data-channel="${escapeHtml(
    followUp.channel
  )}" data-status="${escapeHtml(followUp.leadStatus)}">
    <td>
      <strong>${formatDate(followUp.contactedAt)}</strong>
      <small class="text-faint" style="display:block">${escapeHtml(
        followUp.userName
      )}</small>
    </td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "users",
          { size: 16 }
        )}</span>
        <div>
          <strong>${escapeHtml(followUp.leadName)}</strong>
          <small>${escapeHtml(followUp.leadPhone)} · ${escapeHtml(
    followUp.branchName
  )}</small>
        </div>
      </div>
    </td>
    <td><span class="code-pill">${escapeHtml(
      CHANNEL_LABEL[followUp.channel] || "Lainnya"
    )}</span></td>
    <td class="cell-note">${escapeHtml(followUp.notes)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${
      followUp.nextFollowUpAt ? formatDate(followUp.nextFollowUpAt) : "—"
    }</td>
    <td>
      <div class="table-actions">
        ${
          canManage
            ? iconButton({
                iconName: "trash",
                label: `Hapus follow-up ${followUp.leadName}`,
                variant: "ghost",
                size: "sm",
                attrs: `data-action="delete" data-entity="follow-up" data-id="${followUp.id}"`,
              })
            : ""
        }
      </div>
    </td>
  </tr>`;
}

export function renderFollowUpsPage({ user }) {
  const followUps = listFollowUps();
  const leads = listLeads();
  const canManage = hasPermission(user, "followups.manage");

  const scheduledLeads = leads.filter(
    (lead) =>
      lead.nextFollowUpAt && !["enrolled", "lost"].includes(lead.status)
  );
  const overdueLeads = scheduledLeads.filter(
    (lead) => new Date(lead.nextFollowUpAt).getTime() < todayStart()
  );
  const convertedLeads = leads.filter((lead) => lead.status === "enrolled");

  return `${pageHeader({
    eyebrow: "Marketing / Follow-up",
    title: "Follow-up Management",
    description: `${followUps.length} catatan follow-up untuk ${scheduledLeads.length} lead terjadwal. Pantau komunikasi dan jaga pipeline tetap bergerak.`,
    actions: canManage
      ? button({
          label: "Catat Follow-up",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="follow-up"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Follow-up",
        value: followUps.length,
        iconName: "message",
        helper: `${leads.length} lead terdaftar`,
      })}
      ${statCard({
        label: "Lead Terjadwal",
        value: scheduledLeads.length,
        iconName: "calendar",
        helper: "Punya jadwal berikutnya",
      })}
      ${statCard({
        label: "Terlambat",
        value: overdueLeads.length,
        iconName: "alert-circle",
        helper: "Jadwal sudah lewat",
      })}
      ${statCard({
        label: "Lead Terkonversi",
        value: convertedLeads.length,
        iconName: "check-circle",
        helper: "Status terkonversi",
      })}
    </section>

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(260px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari lead, catatan, PIC..." aria-label="Cari follow-up" data-table-filter />
          </div>
          <select class="select" aria-label="Filter kanal follow-up" data-table-channel-filter style="width:auto;min-width:170px">
            <option value="">Semua kanal</option>
            ${FOLLOW_UP_CHANNELS.map(
              (channel) =>
                `<option value="${channel.value}">${channel.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${followUps.length} catatan`,
          "neutral"
        )}</div>
      </div>
      ${
        followUps.length
          ? `<div class="table-wrap"><table class="data-table" id="follow-ups-table">
            <thead><tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Lead</th>
              <th scope="col">Kanal</th>
              <th scope="col">Hasil / Catatan</th>
              <th scope="col">Status Lead</th>
              <th scope="col">Berikutnya</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${followUps
              .map((followUp) => row(followUp, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "message",
              title: "Belum ada follow-up",
              message:
                "Catat komunikasi pertama dengan lead agar riwayat dan jadwalnya terlacak.",
            })
      }
    </section>
  </div>
  ${followUpModal({ leads })}`;
}
