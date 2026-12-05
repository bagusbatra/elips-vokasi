import { getDb, updateDb } from "../../core/database/database.js";
import { nowIso, uid } from "../../utils/helpers.js";
import { LEAD_STATUSES } from "./lead-service.js";
import { logActivity } from "../notification/activity-service.js";

export const FOLLOW_UP_CHANNELS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "phone", label: "Telepon" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting / Tatap Muka" },
  { value: "other", label: "Lainnya" },
];

const CHANNEL_VALUES = FOLLOW_UP_CHANNELS.map((channel) => channel.value);
const STATUS_VALUES = LEAD_STATUSES.map((status) => status.value);

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function decorate(db, followUp) {
  const lead = db.leads.find((item) => item.id === followUp.leadId);
  const branch = db.branches.find((item) => item.id === lead?.branchId);
  const user = db.users.find((item) => item.id === followUp.userId);

  return {
    ...followUp,
    leadName: lead?.name || "Lead tidak ditemukan",
    leadPhone: lead?.phone || "",
    leadStatus: lead?.status || "",
    branchName: branch?.name || "—",
    userName: user?.name || "Sistem",
  };
}

export function listFollowUps({ leadId = "", channel = "" } = {}) {
  const db = getDb();
  return (db.followUps || [])
    .filter((followUp) => !leadId || followUp.leadId === leadId)
    .filter((followUp) => !channel || followUp.channel === channel)
    .map((followUp) => decorate(db, followUp))
    .sort((a, b) => {
      const byDate = b.contactedAt.localeCompare(a.contactedAt);
      return byDate || b.createdAt.localeCompare(a.createdAt);
    });
}

export function getFollowUp(id) {
  const db = getDb();
  const followUp = (db.followUps || []).find((item) => item.id === id);
  return followUp ? decorate(db, followUp) : null;
}

function normalize(payload) {
  return {
    leadId: payload.leadId || "",
    contactedAt: payload.contactedAt || todayValue(),
    channel: CHANNEL_VALUES.includes(payload.channel)
      ? payload.channel
      : "whatsapp",
    statusAfter: STATUS_VALUES.includes(payload.statusAfter)
      ? payload.statusAfter
      : "",
    nextFollowUpAt: payload.nextFollowUpAt || "",
    notes: String(payload.notes || "").trim(),
  };
}

function assertValid(data) {
  const db = getDb();
  if (!db.leads.some((lead) => lead.id === data.leadId)) {
    throw new Error("Lead wajib dipilih.");
  }
  if (Number.isNaN(new Date(data.contactedAt).getTime())) {
    throw new Error("Tanggal follow-up tidak valid.");
  }
  if (data.notes.length < 3) {
    throw new Error("Catatan follow-up minimal 3 karakter.");
  }
  if (
    data.nextFollowUpAt &&
    Number.isNaN(new Date(data.nextFollowUpAt).getTime())
  ) {
    throw new Error("Tanggal follow-up berikutnya tidak valid.");
  }
}

export function createFollowUp(payload) {
  const data = normalize(payload);
  assertValid(data);

  const followUp = {
    id: uid("followup"),
    ...data,
    userId: payload.actorId || "",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  let leadName = "";

  updateDb((db) => {
    const lead = db.leads.find((item) => item.id === data.leadId);
    leadName = lead.name;

    db.followUps = db.followUps || [];
    db.followUps.push(followUp);

    if (data.statusAfter) lead.status = data.statusAfter;
    lead.nextFollowUpAt = data.nextFollowUpAt;
    lead.updatedAt = nowIso();
  });

  logActivity({
    userId: payload.actorId,
    action: "create",
    entity: "follow-up",
    entityId: followUp.id,
    message: `Mencatat follow-up untuk lead ${leadName}.`,
  });

  return followUp;
}

export function deleteFollowUp(id, actorId) {
  const db = getDb();
  const followUp = (db.followUps || []).find((item) => item.id === id);
  if (!followUp) throw new Error("Follow-up tidak ditemukan.");

  const lead = db.leads.find((item) => item.id === followUp.leadId);

  updateDb((database) => {
    database.followUps = (database.followUps || []).filter(
      (item) => item.id !== id
    );
  });

  logActivity({
    userId: actorId,
    action: "delete",
    entity: "follow-up",
    entityId: id,
    message: `Menghapus follow-up untuk lead ${
      lead?.name || followUp.leadId
    }.`,
  });

  return true;
}
