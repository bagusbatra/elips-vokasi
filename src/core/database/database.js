import { storage } from "../storage/local-storage.js";
import { createSeedData } from "./seed.js";

const DB_KEY = "db";
const DB_VERSION = 6;

let cache = null;

function isCurrent(data) {
  return Boolean(data) && data.meta?.version === DB_VERSION;
}

export function ensureSeeded() {
  const stored = storage.get(DB_KEY);
  if (isCurrent(stored)) {
    cache = stored;
    return cache;
  }
  cache = createSeedData();
  storage.set(DB_KEY, cache);
  return cache;
}

export function getDb() {
  return cache || ensureSeeded();
}

export function saveDb(db) {
  db.meta.updatedAt = new Date().toISOString();
  cache = db;
  storage.set(DB_KEY, db);
  return db;
}

export function updateDb(mutator) {
  const db = getDb();
  const result = mutator(db);
  saveDb(db);
  return result;
}

export function resetDb() {
  cache = createSeedData();
  storage.set(DB_KEY, cache);
  return cache;
}
