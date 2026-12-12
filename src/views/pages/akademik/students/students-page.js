import { icon } from "../../../components/common/icons.js";
import {
  alert,
  avatar,
  badge,
  emptyState,
  escapeHtml,
  iconButton,
  pageHeader,
  statCard,
} from "../../../components/common/ui.js";
import { hasPermission } from "../../../../core/rbac/rbac.js";
import { formatDate } from "../../../../utils/formatters/date.js";
import {
  STUDENT_STATUSES,
  listStudents,
} from "../../../../services/academic/student-service.js";
import { studentModal } from "./student-form.js";

const STATUS_META = Object.fromEntries(
  STUDENT_STATUSES.map((status) => [status.value, status])
);

function row(student, canManage) {
  const status = STATUS_META[student.status] || STATUS_META.active;

  return `<tr data-row data-status="${escapeHtml(student.status)}">
    <td>
      <div class="table-user">
        ${avatar(student.name, "sm")}
        <div>
          <strong>${escapeHtml(student.name)}</strong>
          <small>${escapeHtml(student.phone)}${
            student.email ? ` · ${escapeHtml(student.email)}` : ""
          }</small>
          <small class="text-faint" style="display:block">${escapeHtml(
            student.code
          )}${
            student.registrationCode
              ? ` · ${escapeHtml(student.registrationCode)}`
              : ""
          }</small>
        </div>
      </div>
    </td>
    <td>
      <div><strong>${escapeHtml(student.programName)}</strong><small class="text-faint" style="display:block">${escapeHtml(
        student.academicYearCode
      )}</small></div>
    </td>
    <td>${escapeHtml(student.branchName)}</td>
    <td>${formatDate(student.enrolledAt)}</td>
    <td>${badge(status.label, status.variant, true)}</td>
    <td>${
      canManage
        ? `<div class="table-actions">${iconButton({
            iconName: "edit",
            label: `Edit data siswa ${student.name}`,
            size: "sm",
            attrs: `data-action="edit" data-entity="student" data-id="${student.id}"`,
          })}</div>`
        : `<span class="text-faint">—</span>`
    }</td>
  </tr>`;
}

export function renderStudentsPage({ user }) {
  const students = listStudents();
  const canManage = hasPermission(user, "students.manage");

  const activeCount = students.filter(
    (student) => student.status === "active"
  ).length;
  const inactiveCount = students.length - activeCount;
  const programCount = new Set(
    students.map((student) => student.programId).filter(Boolean)
  ).size;
  const branchCount = new Set(
    students.map((student) => student.branchId).filter(Boolean)
  ).size;
  const year = new Date().getFullYear();
  const newThisYear = students.filter((student) =>
    String(student.enrolledAt || "").startsWith(String(year))
  ).length;

  return `${pageHeader({
    eyebrow: "Akademik / Data Siswa",
    title: "Data Siswa",
    description: `${students.length} siswa terdaftar, ${activeCount} aktif. Data siswa terbentuk otomatis saat pendaftar dikonversi dari proses admission.`,
  })}
  <div class="content-stack">
    <section class="stat-grid">
      ${statCard({
        label: "Total Siswa",
        value: students.length,
        iconName: "users",
        helper: `${activeCount} aktif · ${inactiveCount} nonaktif`,
      })}
      ${statCard({
        label: "Siswa Baru",
        value: newThisYear,
        iconName: "graduation",
        helper: `Masuk tahun ${year}`,
      })}
      ${statCard({
        label: "Program Terisi",
        value: programCount,
        iconName: "book",
        helper: "Program memiliki siswa aktif",
      })}
      ${statCard({
        label: "Cabang Terisi",
        value: branchCount,
        iconName: "building",
        helper: "Cabang dengan siswa terdaftar",
      })}
    </section>

    ${alert({
      variant: "info",
      title: "Sumber data siswa",
      message:
        "Siswa dibuat dari konversi pendaftaran yang diterima. Di sini Anda dapat memperbarui kontak dan status siswa tanpa mengubah data akademik asal.",
    })}

    <section class="card card--flush">
      <div class="table-toolbar">
        <div class="table-toolbar__group">
          <div class="input-group" style="width:min(280px,100%)">
            <span class="input-group__icon">${icon("search", { size: 16 })}</span>
            <input class="input" type="search" placeholder="Cari nama, kode, program, cabang..." aria-label="Cari siswa" data-table-filter />
          </div>
          <select class="select" aria-label="Filter status siswa" data-table-status-filter style="width:auto;min-width:170px">
            <option value="">Semua status</option>
            ${STUDENT_STATUSES.map(
              (status) =>
                `<option value="${status.value}">${status.label}</option>`
            ).join("")}
          </select>
        </div>
        <div class="table-toolbar__group">${badge(
          `${students.length} siswa`,
          "neutral"
        )}</div>
      </div>
      ${
        students.length
          ? `<div class="table-wrap"><table class="data-table" id="students-table">
            <thead><tr>
              <th scope="col">Siswa</th>
              <th scope="col">Program</th>
              <th scope="col">Cabang</th>
              <th scope="col">Tanggal Masuk</th>
              <th scope="col">Status</th>
              <th scope="col">Aksi</th>
            </tr></thead>
            <tbody>${students
              .map((student) => row(student, canManage))
              .join("")}</tbody>
          </table></div>`
          : emptyState({
              iconName: "users",
              title: "Belum ada siswa",
              message:
                "Siswa akan muncul di sini setelah pendaftar berhasil dikonversi menjadi siswa aktif.",
            })
      }
    </section>
  </div>
  ${studentModal()}`;
}
