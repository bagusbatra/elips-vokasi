import { getDb, updateDb } from "../../core/database/database.js";
import { session } from "../../core/auth/session.js";
import { hydrateUser } from "../../core/rbac/rbac.js";
import { normalizeEmail, hashPassword, nowIso } from "../../utils/helpers.js";
import { logActivity } from "../notification/activity-service.js";

export function getCurrentUser() {
  const userId = session.getUserId();
  if (!userId) return null;

  const db = getDb();
  const user = db.users.find((item) => item.id === userId);
  if (!user) {
    session.clear();
    return null;
  }
  return hydrateUser(user);
}

export function login({ email, password }) {
  const db = getDb();
  const user = db.users.find(
    (item) => item.email === normalizeEmail(email)
  );

  if (!user || user.passwordHash !== hashPassword(password)) {
    return { ok: false, error: "Email atau password salah." };
  }

  if (user.status !== "active") {
    return {
      ok: false,
      error: "Akun Anda tidak aktif. Hubungi Super Admin untuk bantuan.",
    };
  }

  updateDb((data) => {
    const target = data.users.find((item) => item.id === user.id);
    target.lastActiveAt = nowIso();
  });

  session.set(user.id);
  logActivity({
    userId: user.id,
    action: "login",
    entity: "auth",
    message: `${user.name} masuk ke sistem.`,
  });

  return { ok: true, user: getCurrentUser() };
}

export function logout() {
  const user = getCurrentUser();
  if (user) {
    logActivity({
      userId: user.id,
      action: "logout",
      entity: "auth",
      message: `${user.name} keluar dari sistem.`,
    });
  }
  session.clear();
}
