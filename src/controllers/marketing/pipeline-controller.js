import { moveLeadStatus } from "../../services/marketing/lead-service.js";

export const pipelineController = {
  form: "pipeline",
  singular: "Pipeline",

  actions: {
    move(id, ctx, element) {
      const status =
        element?.value || element?.getAttribute("data-to-status") || "";
      moveLeadStatus(id, status, ctx.user.id);
      return { message: "Status lead berhasil dipindahkan." };
    },
  },
};
