import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterApplications,
  formatSafeTelHref,
  sanitizeAdminNote,
  sanitizeApplicationPayload,
  summarizeApplications,
} from './adminLogic';
import type { ApplicationRecord } from '../types/academy';

const SAMPLE_APPS: ApplicationRecord[] = [
  {
    id: 'app-1',
    studentName: 'তানভীর আহমেদ',
    guardianPhone: '01817835353',
    fatherName: 'মোঃ কামাল হোসেন',
    motherName: 'মোসাঃ রিনা বেগম',
    submittedAtIso: '2026-11-29T10:00:00Z',
    status: 'pending',
    deletedAtIso: null,
  },
  {
    id: 'app-2',
    studentName: 'নাফিসা তাবাসসুম',
    guardianPhone: '01711223344',
    fatherName: 'মোঃ জাহাঙ্গীর আলম',
    motherName: 'সালমা খাতুন',
    submittedAtIso: '2026-11-29T11:00:00Z',
    status: 'contacted',
    deletedAtIso: null,
    adminNote: 'শনিবার বিকালে আসবে',
  },
  {
    id: 'app-3',
    studentName: 'রাফি হাসান',
    guardianPhone: '01911223344',
    fatherName: 'আব্দুল করিম',
    motherName: 'ফাতেমা বেগম',
    submittedAtIso: '2026-11-29T12:00:00Z',
    status: 'enrolled',
    deletedAtIso: null,
  },
  {
    id: 'app-4',
    studentName: 'সাকিব আল হাসান',
    guardianPhone: '01611223344',
    fatherName: 'মোঃ রফিকুল ইসলাম',
    motherName: 'নাসরিন আক্তার',
    submittedAtIso: '2026-11-29T09:00:00Z',
    status: 'pending',
    deletedAtIso: '2026-11-29T13:00:00Z',
  },
];

test('filterApplications separates all, active, and deleted applications and searches all fields', () => {
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: '', statusFilter: 'all', view: 'all' }).length,
    4,
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: '', statusFilter: 'all', view: 'active' }).length,
    3,
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: '', statusFilter: 'all', view: 'deleted' }).length,
    1,
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: 'কামাল', statusFilter: 'all', view: 'active' })[0]
      ?.id,
    'app-1',
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: 'সালমা', statusFilter: 'all', view: 'active' })[0]
      ?.id,
    'app-2',
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: 'শনিবার', statusFilter: 'all', view: 'active' })[0]
      ?.id,
    'app-2',
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: 'রফিকুল', statusFilter: 'all', view: 'deleted' })[0]
      ?.id,
    'app-4',
  );
  assert.equal(
    filterApplications(SAMPLE_APPS, { search: '', statusFilter: 'pending', view: 'active' }).length,
    1,
  );
});

test('summarizeApplications counts active statuses and deleted separately', () => {
  const summary = summarizeApplications(SAMPLE_APPS);
  assert.deepEqual(summary, {
    total: 3,
    pending: 1,
    contacted: 1,
    enrolled: 1,
    deleted: 1,
  });
});

test('sanitizeApplicationPayload validates and normalizes all 4 required fields', () => {
  const valid = sanitizeApplicationPayload({
    studentName: '  তানভীর আহমেদ  ',
    guardianPhone: '01817-835353',
    fatherName: '  মোঃ কামাল হোসেন ',
    motherName: ' মোসাঃ রিনা বেগম ',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(valid.data, {
      studentName: 'তানভীর আহমেদ',
      guardianPhone: '01817835353',
      fatherName: 'মোঃ কামাল হোসেন',
      motherName: 'মোসাঃ রিনা বেগম',
    });
  }

  assert.equal(
    sanitizeApplicationPayload({
      studentName: 'রাহিম',
      guardianPhone: '12345',
      fatherName: 'কামাল',
      motherName: 'রিনা',
    }).ok,
    false,
  );

  assert.equal(
    sanitizeApplicationPayload({
      studentName: 'রাহিম',
      guardianPhone: '01817835353',
      fatherName: '',
      motherName: 'রিনা',
    }).ok,
    false,
  );

  assert.equal(
    sanitizeApplicationPayload({
      studentName: 'রাহিম',
      guardianPhone: '01817835353',
      fatherName: 'কামাল',
      motherName: 'ক',
    }).ok,
    false,
  );
});

test('formatSafeTelHref only permits valid Bangladeshi phone numbers', () => {
  assert.equal(formatSafeTelHref('01817-835353'), 'tel:01817835353');
  assert.equal(formatSafeTelHref('javascript:alert(1)'), null);
  assert.equal(formatSafeTelHref('12345'), null);
});

test('sanitizeAdminNote trims whitespace and enforces max length', () => {
  assert.equal(sanitizeAdminNote('  ফোন করেছি  '), 'ফোন করেছি');
  assert.equal(sanitizeAdminNote(null), '');
  assert.equal(sanitizeAdminNote('ক'.repeat(350)).length, 300);
});
