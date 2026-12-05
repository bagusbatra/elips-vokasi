import {
  createFollowUp,
  deleteFollowUp,
} from "../../services/marketing/follow-up-service.js";

export const followUpController = {
  form: "follow-up",
  singular: "Follow-up",

  submit(formData, _id, ctx) {
    createFollowUp({
      leadId: formData.get("leadId"),
      contactedAt: formData.get("contactedAt"),
      channel: formData.get("channel"),
      statusAfter: formData.get("statusAfter"),
      nextFollowUpAt: formData.get("nextFollowUpAt"),
      notes: formData.get("notes"),
      actorId: ctx.user.id,
    });

    return { ok: true, message: "Follow-up berhasil dicatat." };
  },

  actions: {
    delete(id, ctx) {
      deleteFollowUp(id, ctx.user.id);
      return { message: "Follow-up berhasil dihapus." };
    },
  },
};
