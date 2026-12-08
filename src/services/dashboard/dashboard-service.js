import { getDb } from "../../core/database/database.js";
import { hasPermission } from "../../core/rbac/rbac.js";
import { listActivity } from "../notification/activity-service.js";

export function getDashboardData(user) {
  const db = getDb();
  const currentYear = db.academicYears.find((year) => year.isCurrent) || null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const scheduledFollowUps = db.leads.filter(
    (lead) =>
      lead.nextFollowUpAt && !["enrolled", "lost"].includes(lead.status)
  );
  const overdueFollowUps = scheduledFollowUps.filter(
    (lead) => new Date(lead.nextFollowUpAt).getTime() < today.getTime()
  );

  return {
    counts: {
      users: db.users.length,
      activeUsers: db.users.filter((userItem) => userItem.status === "active").length,
      branches: db.branches.length,
      programs: db.programs.length,
      academicYears: db.academicYears.length,
      leads: db.leads.length,
      newLeads: db.leads.filter((lead) => lead.status === "new").length,
      registeredLeads: db.leads.filter((lead) =>
        ["registered", "enrolled"].includes(lead.status)
      ).length,
      followUps: (db.followUps || []).length,
      scheduledFollowUps: scheduledFollowUps.length,
      overdueFollowUps: overdueFollowUps.length,
      registrations: (db.registrations || []).length,
      pendingRegistrations: (db.registrations || []).filter(
        (registration) => registration.status === "submitted"
      ).length,
      enrolledRegistrations: (db.registrations || []).filter(
        (registration) => registration.status === "enrolled"
      ).length,
      students: (db.students || []).length,
      activeStudents: (db.students || []).filter(
        (student) => student.status === "active"
      ).length,
      billings: (db.billings || []).filter((billing) => billing.status !== "void").length,
      unpaidBillings: (db.billings || []).filter((billing) =>
        ["unpaid", "partial"].includes(billing.status)
      ).length,
      outstandingAmount: (db.billings || [])
        .filter((billing) => ["unpaid", "partial"].includes(billing.status))
        .reduce(
          (sum, billing) =>
            sum + Math.max(Number(billing.amount) - Number(billing.paidAmount), 0),
          0
        ),
      paidAmount: (db.billings || [])
        .filter((billing) => billing.status !== "void")
        .reduce((sum, billing) => sum + (Number(billing.paidAmount) || 0), 0),
    },
    currentYear,
    recentActivity: hasPermission(user, "activity.view")
      ? listActivity(6)
      : [],
  };
}
