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
import { field, formModal } from "../../../components/forms/form-controls.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  CLASS_SHIFTS,
  CLASS_STATUSES,
  listClasses,
  listInstructorCandidates,
} from "../../../../services/academic/class-service.js";
import { listCohorts } from "../../../../services/academic/cohort-service.js";

const STATUS_META = Object.fromEntries(
  CLASS_STATUSES.map((status) => [status.value, status])
);
const SHIFT_META = Object.fromEntries(
  CLASS_SHIFTS.map((shift) => [shift.value, shift])
);

function capacity(item) {
  return `<div class="class-capacity">
    <strong>${item.capacity} siswa</strong>
    <small>${item.cohortStudentCount} siswa di angkatan</small>
  </div>`;
}

function row(item, canManage) {
  const status = STATUS_META[item.status] || STATUS_META.planned;
  const shift = SHIFT_META[item.shift] || SHIFT_META.morning;

  return `<tr data-row data-status="${escapeHtml(item.status)}">
    <td><span class="code-pill">${escapeHtml(item.code)}</span></td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "grid",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(
    item.notes || "Rombongan belajar"
  )}</small></div>
      </div>
    </td>
    <td>
      <div><strong>${escapeHtml(item.programName)}</strong><small class="text-faint" style="display:block">${escapeHtml(
    item.cohortCode
  )} · ${escapeHtml(item.academicYearCode)} · ${escapeHtml(
    item.branchName
  )}</small></div>
    </td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "user",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(item.instructorName)}</strong><small>${escapeHtml(
    item.instructorEmail || "Instruktur kelas"
  )}</small></div>
      </div>
    </td>
    <td>
      <div>${badge(shift.label, "neutral", true)}</div>
      <small class="text-faint">${escapeHtml(item.room)}</small>
    </td>
    <td>${formatDate(item.startDate)} — ${formatDate(item.endDate)}</td>
    <td>${capacity(item)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${
      canManage
        ? `<div class="table-actions">
          ${iconButton({
            iconName: "edit",
            label: `Edit kelas ${item.name}`,
            size: "sm",
            attrs: `data-action="edit" data-entity="class" data-id="${item.id}"`,
          })}
          ${iconButton({
            iconName: "trash",
            label: `Hapus kelas ${item.name}`,
            variant: "ghost",
            size: "sm",
            attrs: `data-action="delete" data-entity="class" data-id="${item.id}" data-label="kelas ${escapeHtml(item.name)}"`,
          })}
        </div>`
        : `<span class="text-faint">—</span>`
    }</td>
  </tr>`;
}

export function renderClassesPage({ user }) {
  const classes = listClasses();
  const cohorts = listCohorts().filter((cohort) => cohort.status !== "cancelled");
  const instructors = listInstructorCandidates();
  const canManage = hasPermission(user, "classes.manage");

  const active = classes.filter((item) => item.status === "active").length;
  const waiting = classes.filter((item) =>
    ["planned", "paused"].includes(item.status)
  ).length;
  const totalCapacity = classes
    .filter((item) => item.status !== "cancelled")
    .reduce((sum, item) => sum + item.capacity, 0);
  const teachingInstructors = new Set(
    classes
      .filter((item) => item.status !== "cancelled")
      .map((item) => item.instructorId)
  ).size;

  const fields = [
    field({
      name: "code",
      label: "Kode Kelas",
      required: true,
      placeholder: "SE-25A-PAGI",
    }),
    field({
      name: "name",
      label: "Nama Kelas",
      required: true,
      placeholder: "Software Engineering 2025 A — Kelas Pagi",
      colSpan: "full",
    }),
    field({
      name: "cohortId",
      label: "Angkatan",
      type: "select",
      required: true,
      options: [
        { value: "", label: "— Pilih angkatan —" },
        ...cohorts.map((cohort) => ({
          value: cohort.id,
          label: `${cohort.code} — ${cohort.name}`,
        })),
      ],
      hint: "Kapasitas kelas tidak boleh melebihi kapasitas angkatan.",
    }),
    field({
      name: "instructorId",
      label: "Instruktur",
      type: "select",
      required: true,
      options: [
        { value: "", label: "— Pilih instruktur —" },
        ...instructors.map((instructor) => ({
          value: instructor.id,
          label: `${instructor.name} · ${instructor.email}`,
        })),
      ],
    }),
    field({
      name: "room",
      label: "Ruang Kelas",
      required: true,
      placeholder: "Lab Software 1",
    }),
    field({
      name: "capacity",
      label: "Kapasitas Kelas",
      type: "number",
      min: 1,
      required: true,
      placeholder: "20",
    }),
    field({
      name: "shift",
      label: "Sesi",
      type: "select",
      options: CLASS_SHIFTS.map((shift) => ({
        value: shift.value,
        label: shift.label,
      })),
    }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: CLASS_STATUSES.map((status) => ({
        value: status.value,
        label: status.label,
      })),
    }),
    field({
      name: "startDate",
      label: "Tanggal Mulai",
      type: "date",
      required: true,
    }),
    field({
      name: "endDate",
      label: "Tanggal Selesai",
      type: "date",
      required: true,
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder: "Catatan internal kelas (opsional).",
    }),
  ];

  return `${pageHeader({
    eyebrow: "Akademik / Kelas",
    title: "Kelas",
    description: `${classes.length} kelas tercatat, ${active} sedang berjalan. Bentuk rombongan belajar dari angkatan dengan instruktur, ruang, dan sesi yang jelas.`,
    actions: canManage
      ? button({
          label: "Tambah Kelas",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="class"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Kelas",
        value: classes.length,
        iconName: "grid",
        helper: `${active} berjalan`,
      })}
      ${statCard({
        label: "Menunggu",
        value: waiting,
        iconName: "clock",
        helper: "Direncanakan atau ditunda",
      })}
      ${statCard({
        label: "Total Kapasitas",
        value: totalCapacity,
        iconName: "users",
        helper: "Kelas aktif dan terencana",
      })}
      ${statCard({
        label: "Instruktur Mengajar",
        value: teachingInstructors,
        iconName: "user",
        helper: `${instructors.length} instruktur tersedia`,
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Hubungan kelas, angkatan, dan jadwal",
      message:
        "Setiap kelas terhubung ke satu angkatan dan satu instruktur. Kapasitas kelas tidak boleh melebihi kapasitas angkatan. Jadwal dan presensi akan menghubungkan siswa ke kelas pada modul berikutnya.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(300px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari kode, kelas, instruktur..." aria-label="Cari kelas" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status kelas" data-table-status-filter style="width:auto;min-width:180px">
            <option value="">Semua status</option>
            ${CLASS_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${classes.length} kelas`,
          "neutral"
        )}</div>
      </div>
      ${
        classes.length
          ? `<div class="table-wrap"><table class="data-table" id="classes-table">
            <thead><tr>
              <th scope="col">Kode</th>
              <th scope="col">Kelas</th>
              <th scope="col">Angkatan / Program</th>
              <th scope="col">Instruktur</th>
              <th scope="col">Sesi / Ruang</th>
              <th scope="col">Periode</th>
              <th scope="col">Kapasitas</th>
              <th scope="col">Status</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${classes
              .map((item) => row(item, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "grid",
              title: "Belum ada kelas",
              message:
                "Bentuk kelas dari angkatan yang sudah ada, lalu tugaskan instruktur dan ruang belajar.",
            })
      }
    </section>
  </div>
  ${formModal({
    id: "class-modal",
    form: "class",
    title: "Tambah Kelas",
    description:
      "Kelas membagi angkatan menjadi rombongan belajar dengan instruktur, ruang, dan sesi terjadwal.",
    fields,
    submitLabel: "Simpan Kelas",
  })}`;
}
