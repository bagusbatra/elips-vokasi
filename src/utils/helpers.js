export function uid(prefix = "id") {
  const random =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`;
}

/**
 * Demo-only password hash. Not cryptographically secure.
 * Real applications must hash passwords on the server (bcrypt/argon2).
 */
export function hashPassword(password) {
  const input = `nt-academic-os:${String(password)}`;
  let hash = 5381;
  for (let index = 0; index < input.length; index += 1) {
    hash = ((hash << 5) + hash) ^ input.charCodeAt(index);
  }
  return `h${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function nowIso() {
  return new Date().toISOString();
}

export function clone(value) {
  return typeof structuredClone === "function"
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}
