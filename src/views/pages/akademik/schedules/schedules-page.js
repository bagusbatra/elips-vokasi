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
import {
  SCHEDULE_DAYS,
  SCHEDULE_STATUSES,
  listScheduleClassOptions,
  listScheduleInstructorOptions,
  listSchedules,
} from "../../../../services/academic/schedule-service.js";

const STATUS_META = Object.fromEntries(
  SCHEDULE_STATUSES.map((status) => [status.value, status])
);

function row(item, canManage) {
  const status = STATUS_META[item.status] || STATUS_META.active;

  return `<tr data-row data-status="${escapeHtml(item.status)}" data-day="${item.dayOfWeek}">
    <td>${badge(item.dayLabel, "brand", true)}</td>
    <td>
      <div class="schedule-time">
        <strong>${escapeHtml(item.startTime)} — ${escapeHtml(item.endTime)}</strong>
        <small>${escapeHtml(item.durationLabel)}</small>
      </div>
    </td>
    <td>
      <div class="table-user">
        <span class="stat-card__icon" style="width:32px;height:32px">${icon(
          "grid",
          { size: 16 }
        )}</span>
        <div><strong>${escapeHtml(item.classCode)}</strong><small>${escapeHtml(
    item.className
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
    <td>${escapeHtml(item.room)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${
      canManage
        ? `<div class="table-actions">
          ${iconButton({
            iconName: "edit",
            label: `Edit jadwal kelas ${item.classCode} hari ${item.dayLabel}`,
            size: "sm",
            attrs: `data-action="edit" data-entity="schedule" data-id="${item.id}"`,
          })}
          ${iconButton({
            iconName: "trash",
            label: `Hapus jadwal kelas ${item.classCode} hari ${item.dayLabel}`,
            variant: "ghost",
            size: "sm",
            attrs: `data-action="delete" data-entity="schedule" data-id="${item.id}" data-label="jadwal kelas ${escapeHtml(item.classCode)} hari ${escapeHtml(item.dayLabel)}"`,
          })}
        </div>`
        : `<span class="text-faint">—</span>`
    }</td>
  </tr>`;
}

export function renderSchedulesPage({ user }) {
  const schedules = listSchedules();
  const classOptions = listScheduleClassOptions();
  const instructors = listScheduleInstructorOptions();
  const canManage = hasPermission(user, "schedules.manage");

  const active = schedules.filter((item) => item.status === "active").length;
  const scheduledClasses = new Set(
    schedules
      .filter((item) => item.status !== "cancelled")
      .map((item) => item.classId)
  ).size;
  const activeMinutes = schedules
    .filter((item) => item.status === "active")
    .reduce((sum, item) => sum + item.durationMinutes, 0);
  const weeklyHours = Math.round((activeMinutes / 60) * 10) / 10;
  const scheduledInstructors = new Set(
    schedules
      .filter((item) => item.status !== "cancelled")
      .map((item) => item.instructorId)
  ).size;

  const fields = [
    field({
      name: "classId",
      label: "Kelas",
      type: "select",
      required: true,
      options: [
        { value: "", label: "— Pilih kelas —" },
        ...classOptions.map((item) => ({
          value: item.id,
          label: `${item.code} — ${item.cohortCode} · ${item.programName}`,
        })),
      ],
    }),
    field({
      name: "dayOfWeek",
      label: "Hari",
      type: "select",
      required: true,
      options: [
        { value: "", label: "— Pilih hari —" },
        ...SCHEDULE_DAYS.map((day) => ({ value: day.value, label: day.label })),
      ],
    }),
    field({ name: "startTime", label: "Jam Mulai", type: "time", required: true }),
    field({ name: "endTime", label: "Jam Selesai", type: "time", required: true }),
    field({
      name: "instructorId",
      label: "Instruktur Pengganti",
      type: "select",
      options: [
        { value: "", label: "Ikuti instruktur kelas" },
        ...instructors.map((instructor) => ({
          value: instructor.id,
          label: `${instructor.name} · ${instructor.email}`,
        })),
      ],
      hint: "Kosongkan untuk memakai instruktur yang ditugaskan di kelas.",
    }),
    field({
      name: "room",
      label: "Ruang Pengganti",
      placeholder: "Ikuti ruang kelas",
      hint: "Kosongkan untuk memakai ruang yang ditentukan di kelas.",
    }),
    field({
      name: "status",
      label: "Status",
      type: "select",
      options: SCHEDULE_STATUSES.map((status) => ({
        value: status.value,
        label: status.label,
      })),
    }),
    field({
      name: "notes",
      label: "Catatan",
      type: "textarea",
      colSpan: "full",
      placeholder: "Catatan internal jadwal (opsional).",
    }),
  ];

  return `${pageHeader({
    eyebrow: "Akademik / Jadwal",
    title: "Jadwal Pembelajaran",
    description: `${schedules.length} pertemuan mingguan terjadwal untuk ${scheduledClasses} kelas. Atur hari, jam, instruktur, dan ruang belajar dalam satu kalender mingguan.`,
    actions: canManage
      ? button({
          label: "Tambah Jadwal",
          iconName: "plus",
          attrs: 'data-action="create" data-entity="schedule"',
        })
      : "",
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Jadwal",
        value: schedules.length,
        iconName: "clock",
        helper: `${active} aktif`,
      })}
      ${statCard({
        label: "Kelas Terjadwal",
        value: scheduledClasses,
        iconName: "grid",
        helper: "Dari kelas yang tersedia",
      })}
      ${statCard({
        label: "Jam per Minggu",
        value: weeklyHours,
        iconName: "calendar",
        helper: "Akumulasi jadwal aktif",
      })}
      ${statCard({
        label: "Instruktur Terjadwal",
        value: scheduledInstructors,
        iconName: "user",
        helper: `${instructors.length} instruktur tersedia`,
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Jadwal mingguan",
      message:
        "Jadwal berulang setiap minggu selama periode kelas. Sistem menolak pertemuan yang bertabrakan untuk kelas yang sama maupun instruktur yang sama.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(300px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari kelas, instruktur, ruang..." aria-label="Cari jadwal" data-table-filter />
          </div>
          <select class="select" aria-label="Filter hari" data-table-day-filter style="width:auto;min-width:150px">
            <option value="">Semua hari</option>
            ${SCHEDULE_DAYS.map(
              (day) => `<option value="${day.value}">${day.label}</option>`
            ).join("")}
          </select>
          <select class="select" aria-label="Filter status jadwal" data-table-status-filter style="width:auto;min-width:170px">
            <option value="">Semua status</option>
            ${SCHEDULE_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${schedules.length} jadwal`,
          "neutral"
        )}</div>
      </div>
      ${
        schedules.length
          ? `<div class="table-wrap"><table class="data-table" id="schedules-table">
            <thead><tr>
              <th scope="col">Hari</th>
              <th scope="col">Waktu</th>
              <th scope="col">Kelas</th>
              <th scope="col">Angkatan / Program</th>
              <th scope="col">Instruktur</th>
              <th scope="col">Ruang</th>
              <th scope="col">Status</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${schedules
              .map((item) => row(item, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "clock",
              title: "Belum ada jadwal",
              message:
                "Tambahkan pertemuan mingguan untuk kelas yang sudah dibentuk.",
            })
      }
    </section>
  </div>
  ${formModal({
    id: "schedule-modal",
    form: "schedule",
    title: "Tambah Jadwal",
    description:
      "Tentukan kelas, hari, dan rentang waktu. Instruktur serta ruang akan mengikuti data kelas jika tidak diganti.",
    fields,
    submitLabel: "Simpan Jadwal",
  })}`;
}
