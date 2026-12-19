import { getDb } from "@/lib/db";
import type {
  Department,
  Period,
  ResolvedAssignment,
  Assignment,
  Person,
} from "./types";

export async function listPeriods(): Promise<Period[]> {
  const db = await getDb();
  const periods = await db.getAll("periods");
  return periods.sort((a, b) => a.order - b.order);
}

export async function listDepartments(): Promise<Department[]> {
  const db = await getDb();
  const departments = await db.getAll("departments");
  return departments.sort((a, b) => a.order - b.order);
}

export async function listAllPeople(): Promise<Person[]> {
  const db = await getDb();
  const people = await db.getAll("people");
  return people;
}

export async function listAllAssignments(): Promise<Assignment[]> {
  const db = await getDb();
  const assignments = await db.getAll("assignments");
  return assignments;
}

export async function listAssignmentsByPeriod(
  periodId: string,
): Promise<ResolvedAssignment[]> {
  const db = await getDb();
  const [people, departments, periods, assignments] = await Promise.all([
    db.getAll("people"),
    db.getAll("departments"),
    db.getAll("periods"),
    db.getAll("assignments"),
  ]);

  const peopleMap = new Map(people.map((p) => [p.id, p]));
  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const periodMap = new Map(periods.map((p) => [p.id, p]));

  const targetPeriod = periodMap.get(periodId);
  if (!targetPeriod) return [];

  const inPeriod = assignments
    .filter((a) => a.periodId === periodId)
    .sort((a, b) => a.order - b.order);

  const resolved: ResolvedAssignment[] = [];

  for (const assignment of inPeriod) {
    const person = peopleMap.get(assignment.personId);
    const department = deptMap.get(assignment.departmentId);
    if (!person || !department) continue;

    const otherPeriods = assignments
      .filter(
        (other) =>
          other.personId === assignment.personId && other.periodId !== periodId,
      )
      .map((other) => {
        const otherPeriod = periodMap.get(other.periodId);
        const otherDept = deptMap.get(other.departmentId);
        return {
          periodLabel: otherPeriod?.label ?? "",
          yearRange: otherPeriod?.yearRange ?? "",
          roleTitle: other.roleTitle,
          departmentName: otherDept?.name ?? "",
          sortOrder: otherPeriod?.order ?? 99,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(({ periodLabel, yearRange, roleTitle, departmentName }) => ({
        periodLabel,
        yearRange,
        roleTitle,
        departmentName,
      }));

    resolved.push({
      assignment,
      person,
      department,
      period: targetPeriod,
      otherPeriods,
    });
  }

  return resolved;
}
