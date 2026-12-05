import { getDb } from "../../core/database/database.js";
import { hasPermission } from "../../core/rbac/rbac.js";
import { listActivity } from "../notification/activity-service.js";

export function getDashboardData(user) {
  const db = getDb();
  const currentYear = db.academicYears.find((year) => year.isCurrent) || null;

  return {
    counts: {
      users: db.users.length,
      activeUsers: db.users.filter((userItem) => userItem.status === "active").length,
      branches: db.branches.length,
      programs: db.programs.length,
      academicYears: db.academicYears.length,
    },
    currentYear,
    recentActivity: hasPermission(user, "activity.view")
      ? listActivity(6)
      : [],
  };
}
