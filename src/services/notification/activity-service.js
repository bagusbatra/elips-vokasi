import { getDb, updateDb } from "../../core/database/database.js";
import { uid, nowIso } from "../../utils/helpers.js";

export function logActivity({ userId, action, entity, entityId = "-", message }) {
  updateDb((db) => {
    db.activityLogs.unshift({
      id: uid("log"),
      userId,
      action,
      entity,
      entityId,
      message,
      createdAt: nowIso(),
    });
    db.activityLogs = db.activityLogs.slice(0, 200);
  });
}

export function listActivity(limit = 60) {
  const db = getDb();
  return db.activityLogs.slice(0, limit).map((log) => {
    const user = db.users.find((item) => item.id === log.userId);
    return { ...log, userName: user?.name || "Sistem" };
  });
}
