import { storage } from "../storage/local-storage.js";

const SESSION_KEY = "session";

export const session = {
  getUserId() {
    const value = storage.get(SESSION_KEY);
    return value?.userId || null;
  },

  set(userId) {
    storage.set(SESSION_KEY, { userId, signedInAt: new Date().toISOString() });
  },

  clear() {
    storage.remove(SESSION_KEY);
  },
};
