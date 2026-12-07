import { getDb, updateDb } from "../../core/database/database.js";
import { normalizeEmail, nowIso, uid } from "../../utils/helpers.js";
import { isEmail } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";
import { nextStudentCode } from "../academic/student-service.js";

export const REGISTRATION_STATUSES = [
  { value: "submitted", label: "Menunggu Verifikasi", variant: "info" },
  { value: "verified", label: "Terverifikasi", variant: "brand" },
  { value: "accepted", label: "Diterima", variant: "warning" },
  { value: "enrolled", label: "Siswa Aktif", variant: "success" },
  { value: "rejected", label: "Ditolak", variant: "danger" },
];

const ACTIVE_STATUSES = ["submitted", "verified", "accepted"];

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function decorate(db, registration) {
  const branch = db.branches.find((item) => item.id === registration.branchId);
  const program = db.programs.find((item) => item.id === registration.programId);
  const year = db.academicYears.find(
    (item) => item.id === registration.academicYearId
  );
  const lead = db.leads.find((item) => item.id === registration.leadId);
  const student = (db.students || []).find(
    (item) => item.id === registration.studentId
  );

  return {
    ...registration,
    branchName: branch?.name || "—",
    programName: program?.name || "—",
    academicYearCode: year?.code || "—",
    leadName: lead?.name || "",
    studentCode: student?.code || "",
    studentName: student?.name || "",
  };
}

export function listRegistrations({ status = "", branchId = "" } = {}) {
  const db = getDb();
  return (db.registrations || [])
    .filter((registration) => !branchId || registration.branchId === branchId)
    .filter((registration) => !status || registration.status === status)
    .map((registration) => decorate(db, registration))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getRegistration(id) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  return registration ? decorate(db, registration) : null;
}

function normalize(payload) {
  return {
    leadId: payload.leadId || "",
    name: String(payload.name || "").trim(),
    phone: String(payload.phone || "").trim(),
    email: normalizeEmail(payload.email),
    branchId: payload.branchId || "",
    programId: payload.programId || "",
    academicYearId: payload.academicYearId || "",
    submittedAt: payload.submittedAt || todayValue(),
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data) {
  const db = getDb();
  const program = db.programs.find((item) => item.id === data.programId);
  const lead = data.leadId
    ? db.leads.find((item) => item.id === data.leadId)
    : null;

  if (data.name.length < 2) {
    throw new Error("Nama pendaftar minimal 2 karakter.");
  }
  if (data.phone.replace(/\D/g, "").length < 8) {
    throw new Error("Nomor telepon/WhatsApp minimal 8 digit.");
  }
  if (data.email && !isEmail(data.email)) {
    throw new Error("Format email tidak valid.");
  }
  if (!db.branches.some((branch) => branch.id === data.branchId)) {
    throw new Error("Cabang wajib dipilih.");
  }
  if (!program) {
    throw new Error("Program wajib dipilih.");
  }
  if (program.branchId !== data.branchId) {
    throw new Error("Program yang dipilih tidak tersedia di cabang tersebut.");
  }
  if (!db.academicYears.some((year) => year.id === data.academicYearId)) {
    throw new Error("Tahun akademik wajib dipilih.");
  }
  if (Number.isNaN(new Date(data.submittedAt).getTime())) {
    throw new Error("Tanggal pendaftaran tidak valid.");
  }
  if (data.leadId && !lead) {
    throw new Error("Lead yang dipilih tidak ditemukan.");
  }
}

function assertLeadAvailable(db, leadId, excludeId = "") {
  if (!leadId) return;

  const activeRegistration = (db.registrations || []).find(
    (registration) =>
      registration.leadId === leadId &&
      registration.id !== excludeId &&
      registration.status !== "rejected"
  );

  if (activeRegistration) {
    throw new Error("Lead ini sudah memiliki pendaftaran aktif.");
  }
}

function nextRegistrationCode(db, year = new Date().getFullYear()) {
  const prefix = `REG-${year}-`;
  const highest = (db.registrations || []).reduce((max, registration) => {
    if (!String(registration.code || "").startsWith(prefix)) return max;
    const sequence = Number(registration.code.slice(prefix.length));
    return Number.isFinite(sequence) && sequence > max ? sequence : max;
  }, 0);

  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}

export function createRegistration(payload) {
  const data = normalize(payload);
  const db = getDb();
  assertValid(data);
  assertLeadAvailable(db, data.leadId);

  const registration = {
    id: uid("reg"),
    code: nextRegistrationCode(db),
    ...data,
    studentId: "",
    status: "submitted",
    verifiedAt: "",
    acceptedAt: "",
    enrolledAt: "",
    rejectedAt: "",
    rejectionReason: "",
    actorId: payload.actorId || "",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((database) => {
    database.registrations = database.registrations || [];
    database.registrations.push(registration);

    if (data.leadId) {
      const lead = database.leads.find((item) => item.id === data.leadId);
      if (lead) {
        lead.status = "registered";
        lead.nextFollowUpAt = "";
        lead.updatedAt = nowIso();
      }
    }
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "registration",
    entityId: registration.id,
    message: `Menerima pendaftaran ${registration.name}.`,
  });

  return getRegistration(registration.id);
}

export function updateRegistration(id, payload) {
  const data = normalize(payload);
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);

  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (registration.status === "enrolled") {
    throw new Error("Pendaftaran yang sudah menjadi siswa tidak dapat diubah.");
  }

  assertValid(data);
  assertLeadAvailable(db, data.leadId, id);

  updateDb((database) => {
    const target = database.registrations.find((item) => item.id === id);
    Object.assign(target, data, { updatedAt: nowIso() });
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "registration",
    entityId: id,
    message: `Memperbarui pendaftaran ${data.name}.`,
  });

  return getRegistration(id);
}

export function verifyRegistration(id, actorId) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (registration.status !== "submitted") {
    throw new Error(
      "Hanya pendaftaran yang menunggu verifikasi dapat diverifikasi."
    );
  }

  updateDb((database) => {
    const target = database.registrations.find((item) => item.id === id);
    target.status = "verified";
    target.verifiedAt = todayValue();
    target.updatedAt = nowIso();
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "registration",
    entityId: id,
    message: `Memverifikasi pendaftaran ${registration.name}.`,
  });

  return getRegistration(id);
}

export function acceptRegistration(id, actorId) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (registration.status !== "verified") {
    throw new Error("Pendaftaran harus diverifikasi sebelum diterima.");
  }

  updateDb((database) => {
    const target = database.registrations.find((item) => item.id === id);
    target.status = "accepted";
    target.acceptedAt = todayValue();
    target.updatedAt = nowIso();
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "registration",
    entityId: id,
    message: `Menerima pendaftaran ${registration.name}.`,
  });

  return getRegistration(id);
}

export function rejectRegistration(id, reason, actorId) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (!ACTIVE_STATUSES.includes(registration.status)) {
    throw new Error("Pendaftaran ini tidak dapat ditolak pada status saat ini.");
  }

  const rejectionReason = String(reason || "").trim();
  if (rejectionReason.length < 3) {
    throw new Error("Alasan penolakan minimal 3 karakter.");
  }

  updateDb((database) => {
    const target = database.registrations.find((item) => item.id === id);
    target.status = "rejected";
    target.rejectedAt = todayValue();
    target.rejectionReason = rejectionReason;
    target.updatedAt = nowIso();

    if (target.leadId) {
      const lead = database.leads.find((item) => item.id === target.leadId);
      if (lead) {
        lead.status = "lost";
        lead.nextFollowUpAt = "";
        lead.updatedAt = nowIso();
      }
    }
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "registration",
    entityId: id,
    message: `Menolak pendaftaran ${registration.name}.`,
  });

  return getRegistration(id);
}

export function enrollRegistration(id, actorId) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (registration.status !== "accepted") {
    throw new Error("Pendaftaran harus diterima sebelum menjadi siswa.");
  }

  const enrolledAt = todayValue();
  let student = null;

  updateDb((database) => {
    const target = database.registrations.find((item) => item.id === id);

    student = {
      id: uid("student"),
      code: nextStudentCode(database),
      registrationId: target.id,
      leadId: target.leadId,
      name: target.name,
      phone: target.phone,
      email: target.email,
      branchId: target.branchId,
      programId: target.programId,
      academicYearId: target.academicYearId,
      status: "active",
      enrolledAt,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    database.students = database.students || [];
    database.students.push(student);

    target.status = "enrolled";
    target.enrolledAt = enrolledAt;
    target.studentId = student.id;
    target.updatedAt = nowIso();

    if (target.leadId) {
      const lead = database.leads.find((item) => item.id === target.leadId);
      if (lead) {
        lead.status = "enrolled";
        lead.nextFollowUpAt = "";
        lead.updatedAt = nowIso();
      }
    }
  });

  logActivity({
    userId: actorId,
    action: "create",
    entity: "student",
    entityId: student.id,
    message: `Mengubah pendaftar ${registration.name} menjadi siswa aktif (${student.code}).`,
  });

  return getRegistration(id);
}

export function deleteRegistration(id, actorId) {
  const db = getDb();
  const registration = (db.registrations || []).find((item) => item.id === id);
  if (!registration) throw new Error("Pendaftaran tidak ditemukan.");
  if (registration.status === "enrolled") {
    throw new Error(
      "Pendaftaran yang sudah menjadi siswa tidak dapat dihapus."
    );
  }

  updateDb((database) => {
    database.registrations = (database.registrations || []).filter(
      (item) => item.id !== id
    );

    if (registration.leadId) {
      const lead = database.leads.find(
        (item) => item.id === registration.leadId
      );
      const hasOtherRegistration = database.registrations.some(
        (item) =>
          item.leadId === registration.leadId && item.status !== "rejected"
      );

      if (lead && lead.status === "registered" && !hasOtherRegistration) {
        lead.status = "follow_up";
        lead.updatedAt = nowIso();
      }
    }
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "registration",
    entityId: id,
    message: `Menghapus pendaftaran ${registration.name}.`,
  });

  return true;
}
