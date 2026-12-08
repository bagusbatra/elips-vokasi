import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { isPositiveNumber } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

export const BILLING_STATUSES = [
  { value: "unpaid", label: "Belum Bayar", variant: "danger" },
  { value: "partial", label: "Sebagian", variant: "warning" },
  { value: "paid", label: "Lunas", variant: "success" },
  { value: "void", label: "Dibatalkan", variant: "neutral" },
];

const STATUS_VALUES = BILLING_STATUSES.map((status) => status.value);

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function computeStatus(amount, paidAmount, currentStatus) {
  if (currentStatus === "void") return "void";
  if (paidAmount <= 0) return "unpaid";
  if (paidAmount >= amount) return "paid";
  return "partial";
}

function decorate(db, billing) {
  const student = (db.students || []).find((item) => item.id === billing.studentId);
  const branch = db.branches.find((item) => item.id === billing.branchId);
  const program = db.programs.find((item) => item.id === billing.programId);
  const year = db.academicYears.find((item) => item.id === billing.academicYearId);

  const amount = Number(billing.amount) || 0;
  const paidAmount = Number(billing.paidAmount) || 0;

  return {
    ...billing,
    amount,
    paidAmount,
    balance: Math.max(amount - paidAmount, 0),
    studentName: student?.name || billing.nameSnapshot || "—",
    studentCode: student?.code || "",
    branchName: branch?.name || "—",
    programName: program?.name || "—",
    academicYearCode: year?.code || "—",
  };
}

export function listBillings({ status = "", branchId = "" } = {}) {
  const db = getDb();
  return (db.billings || [])
    .filter((billing) => !branchId || billing.branchId === branchId)
    .filter((billing) => !status || billing.status === status)
    .map((billing) => decorate(db, billing))
    .sort((a, b) => {
      const due = String(a.dueDate || "").localeCompare(String(b.dueDate || ""));
      return due || b.createdAt.localeCompare(a.createdAt);
    });
}

export function getBilling(id) {
  const db = getDb();
  const billing = (db.billings || []).find((item) => item.id === id);
  return billing ? decorate(db, billing) : null;
}

function nextBillingCode(db, year = new Date().getFullYear()) {
  const prefix = `INV-${year}-`;
  const highest = (db.billings || []).reduce((max, billing) => {
    if (!String(billing.code || "").startsWith(prefix)) return max;
    const sequence = Number(billing.code.slice(prefix.length));
    return Number.isFinite(sequence) && sequence > max ? sequence : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}

function normalize(payload) {
  const amount = Math.round(Number(payload.amount) || 0);
  const paidAmount = Math.max(0, Math.round(Number(payload.paidAmount) || 0));
  const requestedStatus = STATUS_VALUES.includes(payload.status)
    ? payload.status
    : "unpaid";

  return {
    studentId: payload.studentId || "",
    description: String(payload.description || "").trim(),
    amount,
    paidAmount: Math.min(paidAmount, amount),
    dueDate: payload.dueDate || "",
    status:
      requestedStatus === "void" ? "void" : computeStatus(amount, paidAmount, requestedStatus),
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data, db) {
  const student = (db.students || []).find((item) => item.id === data.studentId);
  if (!student) throw new Error("Siswa wajib dipilih.");
  if (data.description.length < 3) {
    throw new Error("Deskripsi tagihan minimal 3 karakter.");
  }
  if (!isPositiveNumber(data.amount)) {
    throw new Error("Nominal tagihan harus lebih dari 0.");
  }
  if (data.dueDate && Number.isNaN(new Date(data.dueDate).getTime())) {
    throw new Error("Tanggal jatuh tempo tidak valid.");
  }
  if (data.paidAmount < 0) throw new Error("Nominal bayar tidak valid.");
  if (data.paidAmount > data.amount) {
    throw new Error("Nominal bayar tidak boleh melebihi tagihan.");
  }
  return student;
}

export function createBilling(payload) {
  const db = getDb();
  const data = normalize(payload);
  const student = assertValid(data, db);

  const billing = {
    id: uid("bill"),
    code: nextBillingCode(db),
    studentId: student.id,
    registrationId: student.registrationId || "",
    branchId: student.branchId,
    programId: student.programId,
    academicYearId: student.academicYearId,
    nameSnapshot: student.name,
    description: data.description,
    amount: data.amount,
    paidAmount: data.paidAmount,
    dueDate: data.dueDate,
    status: data.status,
    notes: data.notes,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((database) => {
    database.billings = database.billings || [];
    database.billings.push(billing);
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "billing",
    entityId: billing.id,
    message: `Membuat tagihan ${billing.code} untuk ${student.name}.`,
  });

  return getBilling(billing.id);
}

export function updateBilling(id, payload) {
  const db = getDb();
  const existing = (db.billings || []).find((item) => item.id === id);
  if (!existing) throw new Error("Tagihan tidak ditemukan.");
  if (existing.status === "void") {
    throw new Error("Tagihan yang dibatalkan tidak dapat diubah.");
  }

  const data = normalize(payload);
  const student = assertValid(data, db);

  updateDb((database) => {
    const target = database.billings.find((item) => item.id === id);
    Object.assign(target, {
      studentId: student.id,
      registrationId: student.registrationId || "",
      branchId: student.branchId,
      programId: student.programId,
      academicYearId: student.academicYearId,
      nameSnapshot: student.name,
      description: data.description,
      amount: data.amount,
      paidAmount: data.paidAmount,
      dueDate: data.dueDate,
      status: data.status,
      notes: data.notes,
      updatedAt: nowIso(),
    });
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "billing",
    entityId: id,
    message: `Memperbarui tagihan ${existing.code}.`,
  });

  return getBilling(id);
}

export function recordPayment(id, amount, actorId) {
  const db = getDb();
  const billing = (db.billings || []).find((item) => item.id === id);
  if (!billing) throw new Error("Tagihan tidak ditemukan.");
  if (billing.status === "void") {
    throw new Error("Tagihan yang dibatalkan tidak dapat dibayar.");
  }
  if (billing.status === "paid") {
    throw new Error("Tagihan ini sudah lunas.");
  }

  const payment = Math.round(Number(amount) || 0);
  if (!isPositiveNumber(payment)) {
    throw new Error("Nominal pembayaran harus lebih dari 0.");
  }

  const remaining = Number(billing.amount) - Number(billing.paidAmount);
  if (payment > remaining) {
    throw new Error("Nominal pembayaran melebihi sisa tagihan.");
  }

  updateDb((database) => {
    const target = database.billings.find((item) => item.id === id);
    target.paidAmount = Number(target.paidAmount) + payment;
    target.status = computeStatus(target.amount, target.paidAmount, target.status);
    target.updatedAt = nowIso();
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "billing",
    entityId: id,
    message: `Mencatat pembayaran untuk tagihan ${billing.code}.`,
  });

  return getBilling(id);
}

export function voidBilling(id, actorId) {
  const db = getDb();
  const billing = (db.billings || []).find((item) => item.id === id);
  if (!billing) throw new Error("Tagihan tidak ditemukan.");
  if (billing.status === "paid") {
    throw new Error("Tagihan yang sudah lunas tidak dapat dibatalkan.");
  }
  if (billing.status === "void") return getBilling(id);

  updateDb((database) => {
    const target = database.billings.find((item) => item.id === id);
    target.status = "void";
    target.updatedAt = nowIso();
  });

  logActivity({
    userId: actorId,
    action: "update",
    entity: "billing",
    entityId: id,
    message: `Membatalkan tagihan ${billing.code}.`,
  });

  return getBilling(id);
}

export function deleteBilling(id, actorId) {
  const db = getDb();
  const billing = (db.billings || []).find((item) => item.id === id);
  if (!billing) throw new Error("Tagihan tidak ditemukan.");
  if (billing.status === "paid") {
    throw new Error("Tagihan lunas tidak dapat dihapus.");
  }
  if (Number(billing.paidAmount) > 0 && billing.status !== "void") {
    throw new Error("Tagihan yang sudah memiliki pembayaran tidak dapat dihapus.");
  }

  updateDb((database) => {
    database.billings = (database.billings || []).filter((item) => item.id !== id);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "billing",
    entityId: id,
    message: `Menghapus tagihan ${billing.code}.`,
  });

  return true;
}
