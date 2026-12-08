import { icon } from "../../../components/common/icons.js";
import {
  alert,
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
import { formatCurrency } from "../../../../utils/formatters/currency.js";
import {
  BILLING_STATUSES,
  listBillings,
} from "../../../../services/keuangan/billing-service.js";
import { listStudents } from "../../../../services/academic/student-service.js";
import { billingModal, billingPaymentModal } from "./billing-form.js";

const STATUS_META = Object.fromEntries(
  BILLING_STATUSES.map((status) => [status.value, status])
);

function rowActions(billing, canManage) {
  if (!canManage) return `<span class="text-faint">—</span>`;

  const buttons = [];

  if (["unpaid", "partial"].includes(billing.status)) {
    buttons.push(
      iconButton({
        iconName: "wallet",
        label: `Catat pembayaran ${billing.code}`,
        size: "sm",
        attrs: `data-action="record-payment" data-entity="billing" data-id="${billing.id}"`,
      })
    );
  }

  if (billing.status !== "void") {
    buttons.push(
      iconButton({
        iconName: "edit",
        label: `Edit tagihan ${billing.code}`,
        size: "sm",
        attrs: `data-action="edit" data-entity="billing" data-id="${billing.id}"`,
      })
    );
  }

  if (["unpaid", "partial"].includes(billing.status)) {
    buttons.push(
      iconButton({
        iconName: "x",
        label: `Batalkan tagihan ${billing.code}`,
        variant: "ghost",
        size: "sm",
        attrs: `data-action="void" data-entity="billing" data-id="${billing.id}"`,
      })
    );
  }

  if (
    billing.status === "void" ||
    (billing.status === "unpaid" && Number(billing.paidAmount) === 0)
  ) {
    buttons.push(
      iconButton({
        iconName: "trash",
        label: `Hapus tagihan ${billing.code}`,
        variant: "ghost",
        size: "sm",
        attrs: `data-action="delete" data-entity="billing" data-id="${billing.id}" data-label="tagihan ${escapeHtml(billing.code)}"`,
      })
    );
  }

  return buttons.length
    ? `<div class="table-actions">${buttons.join("")}</div>`
    : `<span class="text-faint">—</span>`;
}

function row(billing, canManage) {
  const status = STATUS_META[billing.status] || STATUS_META.unpaid;
  const due = billing.dueDate ? formatDate(billing.dueDate) : "—";
  const overdue =
    billing.dueDate &&
    ["unpaid", "partial"].includes(billing.status) &&
    new Date(billing.dueDate).getTime() < new Date(new Date().toDateString()).getTime();

  return `<tr data-row data-status="${escapeHtml(billing.status)}">
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon("receipt", { size: 16 })}</span>
        <div>
          <strong>${escapeHtml(billing.code)}</strong>
          <small>${escapeHtml(billing.description)}</small>
        </div>
      </div>
    </td>
    <td>
      <div><strong>${escapeHtml(billing.studentName)}</strong><small class="text-faint" style="display:block">${escapeHtml(billing.studentCode || "—")}</small></div>
    </td>
    <td>${escapeHtml(billing.programName)}</td>
    <td>${formatCurrency(billing.amount)}</td>
    <td>${formatCurrency(billing.paidAmount)}<small class="text-faint" style="display:block">Sisa ${formatCurrency(billing.balance)}</small></td>
    <td>${badge(status.label, status.variant, true)}${overdue ? `<small class="text-faint" style="display:block;margin-top:4px;color:var(--danger-700);font-weight:600">Terlambat</small>` : ""}</td>
    <td>${due}</td>
    <td>${rowActions(billing, canManage)}</td>
  </tr>`;
}

export function renderBillingPage({ user }) {
  const billings = listBillings();
  const students = listStudents();
  const canManage = hasPermission(user, "billing.manage");

  const totalAmount = billings
    .filter((billing) => billing.status !== "void")
    .reduce((sum, billing) => sum + billing.amount, 0);
  const paidAmount = billings
    .filter((billing) => billing.status !== "void")
    .reduce((sum, billing) => sum + billing.paidAmount, 0);
  const outstanding = billings
    .filter((billing) => ["unpaid", "partial"].includes(billing.status))
    .reduce((sum, billing) => sum + billing.balance, 0);
  const unpaidCount = billings.filter((billing) =>
    ["unpaid", "partial"].includes(billing.status)
  ).length;

  return `${pageHeader({
    eyebrow: "Keuangan / Tagihan",
    title: "Tagihan Siswa",
    description: `${billings.length} tagihan tercatat, ${unpaidCount} masih perlu ditindaklanjuti. Kelola tagihan biaya pendidikan siswa secara terpusat.`,
    actions: canManage
      ? button({
          label: "Buat Tagihan",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="billing"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Tagihan",
        value: formatCurrency(totalAmount),
        iconName: "receipt",
        helper: `${billings.filter((b) => b.status !== "void").length} tagihan aktif`,
      })}
      ${statCard({
        label: "Sudah Diterima",
        value: formatCurrency(paidAmount),
        iconName: "wallet",
        helper: "Pembayaran tercatat",
      })}
      ${statCard({
        label: "Sisa Tagihan",
        value: formatCurrency(outstanding),
        iconName: "alert-circle",
        helper: `${unpaidCount} tagihan belum lunas`,
      })}
      ${statCard({
        label: "Siswa Aktif",
        value: students.length,
        iconName: "users",
        helper: "Dapat dibuatkan tagihan",
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Billing dasar",
      message:
        "Catat tagihan per siswa, pantau sisa pembayaran, dan tandai lunas saat pembayaran diterima. Integrasi verifikasi pembayaran lanjutan dapat ditambahkan berikutnya.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(280px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari kode, siswa, program..." aria-label="Cari tagihan" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status tagihan" data-table-status-filter style="width:auto;min-width:180px">
            <option value="">Semua status</option>
            ${BILLING_STATUSES.map(
              (status) => `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(`${billings.length} tagihan`, "neutral")}</div>
      </div>
      ${
        billings.length
          ? `<div class="table-wrap"><table class="data-table" id="billings-table">
            <thead><tr>
              <th scope="col">Tagihan</th>
              <th scope="col">Siswa</th>
              <th scope="col">Program</th>
              <th scope="col">Nominal</th>
              <th scope="col">Pembayaran</th>
              <th scope="col">Status</th>
              <th scope="col">Jatuh Tempo</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${billings.map((billing) => row(billing, canManage)).join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "receipt",
              title: "Belum ada tagihan",
              message:
                "Buat tagihan pertama untuk siswa aktif agar pembayaran bisa dipantau.",
            })
      }
    </section>
  </div>
  ${billingModal({ students })}
  ${billingPaymentModal()}`;
}
