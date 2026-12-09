export interface Person {
  id: string;
  fullName: string;
  major: string;
  cohort: string;
  shortBio: string;
  isDemoFixture: boolean;
}

export interface Department {
  id: string;
  name: string;
  shortCode: string;
  summary: string;
  focusAreas: string[];
  order: number;
}

export interface Period {
  id: string;
  label: string;
  yearRange: string;
  isActive: boolean;
  summary: string;
  order: number;
}

export interface Assignment {
  id: string;
  personId: string;
  periodId: string;
  departmentId: string;
  roleTitle: string;
  isLead: boolean;
  order: number;
}

export interface ResolvedAssignment {
  assignment: Assignment;
  person: Person;
  department: Department;
  period: Period;
  otherPeriods: Array<{
    periodLabel: string;
    yearRange: string;
    roleTitle: string;
    departmentName: string;
  }>;
}
