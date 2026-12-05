import { login } from "../../services/auth/auth-service.js";

export const loginController = {
  form: "login",

  submit(formData) {
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    const result = login({ email, password });
    if (!result.ok) {
      return { ok: false, message: result.error, email };
    }
    return { ok: true, message: "Berhasil masuk ke portal.", redirect: "dashboard" };
  },
};
