import { getDb, updateDb } from "../../core/database/database.js";
import { normalizeEmail, nowIso, uid } from "../../utils/helpers.js";
import { isEmail } from "../../utils/validators/validators.js";
import { logActivity } from "../notification/activity-service.js";

export const LEAD_STATUSES = [
  { value: "new", label: "Baru", variant: "info" },
  { value: "contacted", label: "Dihubungi", variant: "brand" },
  { value: "follow_up", label: "Follow-up", variant: "warning" },
  { value: "registered", label: "Mendaftar", variant: "success" },
  { value: "enrolled", label: "Terkonversi", variant: "brand" },
  { value: "lost", label: "Tidak Lanjut", variant: "danger" },
];

export const LEAD_SOURCES = [
  { value: "website", label: "Website" },
  { value: "instagram", label: "Instagram" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "referral", label: "Referral" },
  { value: "school", label: "Sekolah" },
  { value: "walk_in", label: "Walk-in" },
  { value: "other", label: "Lainnya" },
];

const STATUS_VALUES = LEAD_STATUSES.map((status) => status.value);
const SOURCE_VALUES = LEAD_SOURCES.map((source) => source.value);

function decorate(db, lead) {
  const branch = db.branches.find((item) => item.id === lead.branchId);
  const program = db.programs.find((item) => item.id === lead.programId);
  const owner = db.users.find((item) => item.id === lead.ownerId);
  const followUps = (db.followUps || [])
    .filter((followUp) => followUp.leadId === lead.id)
    .sort((a, b) => b.contactedAt.localeCompare(a.contactedAt));

  return {
    ...lead,
    branchName: branch?.name || "—",
    programName: program?.name || "Belum memilih program",
    ownerName: owner?.name || "—",
    followUpCount: followUps.length,
    lastFollowUpAt: followUps[0]?.contactedAt || "",
  };
}

export function listLeads({ branchId = "", status = "" } = {}) {
  const db = getDb();
  return db.leads
    .filter((lead) => !branchId || lead.branchId === branchId)
    .filter((lead) => !status || lead.status === status)
    .map((lead) => decorate(db, lead))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLead(id) {
  const db = getDb();
  const lead = db.leads.find((item) => item.id === id);
  return lead ? decorate(db, lead) : null;
}

function normalize(payload) {
  return {
    name: String(payload.name || "").trim(),
    phone: String(payload.phone || "").trim(),
    email: normalizeEmail(payload.email),
    branchId: payload.branchId || "",
    programId: payload.programId || "",
    source: SOURCE_VALUES.includes(payload.source) ? payload.source : "other",
    status: STATUS_VALUES.includes(payload.status) ? payload.status : "new",
    nextFollowUpAt: payload.nextFollowUpAt || "",
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data) {
  if (data.name.length < 2) {
    throw new Error("Nama calon siswa minimal 2 karakter.");
  }
  if (data.phone.replace(/\D/g, "").length < 8) {
    throw new Error("Nomor telepon/WhatsApp minimal 8 digit.");
  }
  if (data.email && !isEmail(data.email)) {
    throw new Error("Format email tidak valid.");
  }

  const db = getDb();
  if (!db.branches.some((branch) => branch.id === data.branchId)) {
    throw new Error("Cabang wajib dipilih.");
  }
  if (data.programId && !db.programs.some((program) => program.id === data.programId)) {
    throw new Error("Program yang dipilih tidak ditemukan.");
  }
  if (
    data.nextFollowUpAt &&
    Number.isNaN(new Date(data.nextFollowUpAt).getTime())
  ) {
    throw new Error("Tanggal follow-up tidak valid.");
  }
}

export function createLead(payload) {
  const data = normalize(payload);
  assertValid(data);

  const lead = {
    id: uid("lead"),
    ...data,
    ownerId: payload.actorId || "",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  updateDb((db) => db.leads.push(lead));

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "lead",
    entityId: lead.id,
    message: `Menambahkan lead ${lead.name}.`,
  });

  return lead;
}

export function updateLead(id, payload) {
  const data = normalize(payload);
  assertValid(data);

  let updated = null;

  updateDb((db) => {
    const lead = db.leads.find((item) => item.id === id);
    if (!lead) throw new Error("Lead tidak ditemukan.");

    Object.assign(lead, data, { updatedAt: nowIso() });
    updated = lead;
  });

  logActivity({
    userId: payload.actorId,
    action: "update",
    entity: "lead",
    entityId: id,
    message: `Memperbarui lead ${data.name}.`,
  });

  return updated;
}

export function moveLeadStatus(id, status, actorId) {
  if (!STATUS_VALUES.includes(status)) {
    throw new Error("Status pipeline tidak valid.");
  }

  const db = getDb();
  const lead = db.leads.find((item) => item.id === id);
  if (!lead) throw new Error("Lead tidak ditemukan.");
  if (lead.status === status) return lead;

  updateDb((database) => {
    const target = database.leads.find((item) => item.id === id);
    target.status = status;
    target.updatedAt = nowIso();
  });

  const statusLabel =
    LEAD_STATUSES.find((item) => item.value === status)?.label || status;

  logActivity({
    userId: actorId,
    action: "update",
    entity: "lead",
    entityId: id,
    message: `Memindahkan lead ${lead.name} ke tahap ${statusLabel}.`,
  });

  return getLead(id);
}

export function deleteLead(id, actorId) {
  const db = getDb();
  const lead = db.leads.find((item) => item.id === id);
  if (!lead) throw new Error("Lead tidak ditemukan.");

  updateDb((database) => {
    database.leads = database.leads.filter((item) => item.id !== id);
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "lead",
    entityId: id,
    message: `Menghapus lead ${lead.name}.`,
  });

  return true;
}
