import { getDb } from "../../core/database/database.js";

export const STUDENT_STATUSES = [
  { value: "active", label: "Aktif", variant: "success" },
  { value: "inactive", label: "Nonaktif", variant: "neutral" },
];

function decorate(db, student) {
  const branch = db.branches.find((item) => item.id === student.branchId);
  const program = db.programs.find((item) => item.id === student.programId);
  const year = db.academicYears.find(
    (item) => item.id === student.academicYearId
  );
  const registration = (db.registrations || []).find(
    (item) => item.id === student.registrationId
  );

  return {
    ...student,
    branchName: branch?.name || "—",
    programName: program?.name || "—",
    academicYearCode: year?.code || "—",
    registrationCode: registration?.code || "",
  };
}

export function listStudents({ branchId = "", status = "" } = {}) {
  const db = getDb();
  return (db.students || [])
    .filter((student) => !branchId || student.branchId === branchId)
    .filter((student) => !status || student.status === status)
    .map((student) => decorate(db, student))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getStudent(id) {
  const db = getDb();
  const student = (db.students || []).find((item) => item.id === id);
  return student ? decorate(db, student) : null;
}

export function nextStudentCode(db, year = new Date().getFullYear()) {
  const prefix = `NTS-${year}-`;
  const highest = (db.students || []).reduce((max, student) => {
    if (!String(student.code || "").startsWith(prefix)) return max;
    const sequence = Number(student.code.slice(prefix.length));
    return Number.isFinite(sequence) && sequence > max ? sequence : max;
  }, 0);

  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}
