import type {
  ApplicationRecord,
  ApplicationStatus,
  InquiryFormData,
} from '../types/academy.ts';

export type ApplicationViewMode = 'all' | 'active' | 'deleted';

export interface ApplicationFilterOptions {
  search: string;
  statusFilter: ApplicationStatus | 'all';
  view?: ApplicationViewMode;
}

export interface ApplicationSummary {
  total: number;
  pending: number;
  contacted: number;
  enrolled: number;
  deleted: number;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'অপেক্ষমাণ',
  contacted: 'যোগাযোগ হয়েছে',
  enrolled: 'ভর্তি সম্পন্ন',
};

export function isDeletedApplication(app: ApplicationRecord): boolean {
  return typeof app.deletedAtIso === 'string' && app.deletedAtIso.trim().length > 0;
}

export function formatSafeTelHref(phone: string): string | null {
  const normalized = phone.replace(/[\s-]/g, '');
  if (!/^01[3-9]\d{8}$/.test(normalized)) {
    return null;
  }
  return `tel:${normalized}`;
}

export function sanitizeAdminNote(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, 300);
}

export function filterApplications(
  applications: ApplicationRecord[],
  options: ApplicationFilterOptions,
): ApplicationRecord[] {
  const view = options.view ?? 'active';
  const query = options.search.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    const deleted = isDeletedApplication(app);
    if (view === 'active' && deleted) return false;
    if (view === 'deleted' && !deleted) return false;

    if (view !== 'deleted' && options.statusFilter !== 'all' && app.status !== options.statusFilter) {
      return false;
    }

    if (query.length > 0) {
      const nameMatch = app.studentName.toLowerCase().includes(query);
      const phoneMatch = app.guardianPhone.toLowerCase().includes(query);
      const fatherMatch = (app.fatherName ?? '').toLowerCase().includes(query);
      const motherMatch = (app.motherName ?? '').toLowerCase().includes(query);
      const adminNoteMatch = (app.adminNote ?? '').toLowerCase().includes(query);
      const notesMatch = (app.notes ?? '').toLowerCase().includes(query);
      if (
        !nameMatch &&
        !phoneMatch &&
        !fatherMatch &&
        !motherMatch &&
        !adminNoteMatch &&
        !notesMatch
      ) {
        return false;
      }
    }
    return true;
  });

  if (view === 'deleted') {
    return [...filtered].sort((a, b) =>
      (b.deletedAtIso ?? '').localeCompare(a.deletedAtIso ?? ''),
    );
  }

  return filtered;
}

export function summarizeApplications(applications: ApplicationRecord[]): ApplicationSummary {
  let total = 0;
  let pending = 0;
  let contacted = 0;
  let enrolled = 0;
  let deleted = 0;

  for (const app of applications) {
    if (isDeletedApplication(app)) {
      deleted += 1;
      continue;
    }
    total += 1;
    if (app.status === 'pending') pending += 1;
    else if (app.status === 'contacted') contacted += 1;
    else if (app.status === 'enrolled') enrolled += 1;
  }

  return {
    total,
    pending,
    contacted,
    enrolled,
    deleted,
  };
}

export function sanitizeApplicationPayload(
  raw: unknown,
): { ok: true; data: InquiryFormData } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'অবৈধ আবেদন তথ্য।' };
  }

  const record = raw as Record<string, unknown>;
  const studentName = typeof record.studentName === 'string' ? record.studentName.trim() : '';
  const guardianPhoneRaw =
    typeof record.guardianPhone === 'string' ? record.guardianPhone.replace(/[\s-]/g, '') : '';
  const fatherName = typeof record.fatherName === 'string' ? record.fatherName.trim() : '';
  const motherName = typeof record.motherName === 'string' ? record.motherName.trim() : '';

  if (studentName.length < 2 || studentName.length > 80) {
    return { ok: false, error: 'শিক্ষার্থীর নাম ২ থেকে ৮০ অক্ষরের মধ্যে হতে হবে।' };
  }

  if (!/^01[3-9]\d{8}$/.test(guardianPhoneRaw)) {
    return { ok: false, error: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 01817835353)।' };
  }

  if (fatherName.length < 2 || fatherName.length > 80) {
    return { ok: false, error: 'বাবার নাম ২ থেকে ৮০ অক্ষরের মধ্যে হতে হবে।' };
  }

  if (motherName.length < 2 || motherName.length > 80) {
    return { ok: false, error: 'মায়ের নাম ২ থেকে ৮০ অক্ষরের মধ্যে হতে হবে।' };
  }

  return {
    ok: true,
    data: {
      studentName,
      guardianPhone: guardianPhoneRaw,
      fatherName,
      motherName,
    },
  };
}
