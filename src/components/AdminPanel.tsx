import {
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  History,
  Inbox,
  LayoutTemplate,
  Lock,
  LogOut,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { ApplicationRecord, ApplicationStatus } from '../types/academy';
import {
  APPLICATION_STATUS_LABELS,
  filterApplications,
  formatSafeTelHref,
  isDeletedApplication,
  summarizeApplications,
  type ApplicationViewMode,
} from '../utils/adminLogic';
import { CLASS_LABELS } from '../utils/studyLogic';
import { PosterStudio } from './PosterStudio';

interface AdminStatusResponse {
  configured: boolean;
  needsSetup: boolean;
  usingEnvSecret: boolean;
}

const SUBJECT_PREF_LABELS: Record<'both' | 'math' | 'english', string> = {
  both: 'গণিত ও ইংরেজি',
  math: 'শুধু গণিত',
  english: 'শুধু ইংরেজি',
};

const STATUS_TEXT_COLORS: Record<ApplicationStatus, string> = {
  pending: 'text-amber-700',
  contacted: 'text-blue-700',
  enrolled: 'text-emerald-700',
};

export function AdminPanel() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse>({
    configured: true,
    needsSetup: false,
    usingEnvSecret: false,
  });

  // Security: admin session token kept exclusively in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Setup & Login form state
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [adminSection, setAdminSection] = useState<'applications' | 'posters'>('applications');
  const [applicationsView, setApplicationsView] = useState<ApplicationViewMode>('active');
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [appsError, setAppsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatusInfo(data);
      }
    } catch {
      // Keep default state on transient failure
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const fetchApplications = useCallback(async (token: string) => {
    setAppsLoading(true);
    setAppsError(null);
    try {
      const res = await fetch('/api/admin/applications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('সেশন মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।');
        return;
      }
      if (!res.ok) {
        setAppsError('আবেদন তালিকা লোড করা যায়নি। আবার চেষ্টা করুন।');
        return;
      }
      const data = (await res.json()) as { applications: ApplicationRecord[] };
      setApplications(Array.isArray(data.applications) ? data.applications : []);
    } catch {
      setAppsError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি।');
    } finally {
      setAppsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      void fetchApplications(adminToken);
    }
  }, [adminToken, fetchApplications]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (passwordInput.length < 8) {
      setAuthError('অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('দুটি পাসওয়ার্ড মেলেনি। আবার সঠিকভাবে লিখুন।');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'পাসওয়ার্ড সেটআপ করা যায়নি।');
        await loadStatus();
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setShowPassword(false);
      setStatusInfo({ configured: true, needsSetup: false, usingEnvSecret: false });
      setAdminToken(data.token);
    } catch {
      setAuthError('সার্ভারে সংযোগ সমস্যা হয়েছে।');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!passwordInput) {
      setAuthError('অ্যাডমিন পাসওয়ার্ড লিখুন।');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'ভুল পাসওয়ার্ড দিয়েছেন।');
        return;
      }
      setPasswordInput('');
      setShowPassword(false);
      setAdminToken(data.token);
    } catch {
      setAuthError('সার্ভারে সংযোগ সমস্যা হয়েছে।');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setApplications([]);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setAuthError(null);
    setPendingDeleteId(null);
  };

  const handleStatusChange = async (id: string, nextStatus: ApplicationStatus) => {
    if (!adminToken) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        handleLogout();
        setAuthError('সেশন মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { application: ApplicationRecord };
        setApplications((prev) =>
          prev.map((item) => (item.id === id ? data.application : item)),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveAdminNote = async (id: string) => {
    if (!adminToken) return;
    const draft = noteDrafts[id] ?? '';
    setUpdatingId(id);
    setAppsError(null);
    setSavedNoteId(null);
    try {
      const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ adminNote: draft }),
      });
      if (res.status === 401) {
        handleLogout();
        setAuthError('সেশন মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      if (!res.ok) {
        setAppsError('ফলো-আপ নোট সংরক্ষণ করা যায়নি।');
        return;
      }
      const data = (await res.json()) as { application: ApplicationRecord };
      setApplications((prev) =>
        prev.map((item) => (item.id === id ? data.application : item)),
      );
      setNoteDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setSavedNoteId(id);
    } catch {
      setAppsError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি।');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    setUpdatingId(id);
    setAppsError(null);
    try {
      const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (res.status === 401) {
        handleLogout();
        setAuthError('সেশন মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      if (!res.ok) {
        setAppsError('আবেদনটি ডিলিট করা যায়নি। আবার চেষ্টা করুন।');
        return;
      }
      const data = (await res.json()) as { application?: ApplicationRecord };
      const fallbackDeletedAt = new Date().toISOString();
      setApplications((prev) =>
        prev.map((item) =>
          item.id === id
            ? data.application ?? { ...item, deletedAtIso: fallbackDeletedAt }
            : item,
        ),
      );
      setPendingDeleteId(null);
    } catch {
      setAppsError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি।');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRestore = async (id: string) => {
    if (!adminToken) return;
    setUpdatingId(id);
    setAppsError(null);
    try {
      const res = await fetch(`/api/admin/applications/${encodeURIComponent(id)}/restore`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (res.status === 401) {
        handleLogout();
        setAuthError('সেশন মেয়াদ শেষ হয়েছে। আবার লগইন করুন।');
        return;
      }
      if (!res.ok) {
        setAppsError('আবেদনটি পুনরুদ্ধার করা যায়নি। আবার চেষ্টা করুন।');
        return;
      }
      const data = (await res.json()) as { application?: ApplicationRecord };
      setApplications((prev) =>
        prev.map((item) =>
          item.id === id
            ? data.application ?? { ...item, deletedAtIso: null }
            : item,
        ),
      );
    } catch {
      setAppsError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি।');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredApplications = useMemo(
    () =>
      filterApplications(applications, {
        search: searchQuery,
        statusFilter,
        view: applicationsView,
      }),
    [applications, searchQuery, statusFilter, applicationsView],
  );

  const summary = useMemo(() => summarizeApplications(applications), [applications]);

  if (statusLoading) {
    return (
      <section aria-labelledby="admin-heading" className="py-6">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-600">অ্যাডমিন প্যানেল যাচাই করা হচ্ছে...</p>
        </div>
      </section>
    );
  }

  // Unauthenticated View: Either One-Time Setup or Password Login
  if (!adminToken) {
    const isSetup = statusInfo.needsSetup;

    return (
      <section aria-labelledby="admin-heading" className="py-4">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex justify-center overflow-hidden">
            <img
              src="/assets/aistudio/1797736861872_47dcd4d0.jpg"
              alt="জাকারিয়া একাডেমি লোগো"
              className="h-28 w-28 object-contain scale-[1.42] mix-blend-multiply"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-300 shrink-0">
              {isSetup ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 id="admin-heading" className="text-xl font-bold text-slate-900">
                {isSetup ? 'অ্যাডমিন পাসওয়ার্ড সেটআপ' : 'অ্যাডমিন প্যানেল লগইন'}
              </h2>
              <p className="text-xs text-slate-600">
                {isSetup
                  ? 'প্রথমবার প্রবেশের জন্য আপনার অ্যাডমিন পাসওয়ার্ড নির্ধারণ করুন।'
                  : 'ভর্তি আবেদনসমূহ (আবেদন) দেখতে কেবল অ্যাডমিন পাসওয়ার্ড দিন।'}
              </p>
            </div>
          </div>

          {isSetup && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs leading-relaxed text-slate-700">
              নিরাপত্তার স্বার্থে পাসওয়ার্ড কোডে সংরক্ষিত থাকে না। প্রথমবার আপনার নির্ধারিত অ্যাডমিন
              পাসওয়ার্ড দিয়ে প্যানেল লক করুন—এরপর থেকে শুধুমাত্র এই পাসওয়ার্ড দিয়েই প্রবেশ করা যাবে।
            </div>
          )}

          <form
            onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
            className="mt-5 space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-sm font-medium text-slate-800"
              >
                {isSetup ? 'নতুন অ্যাডমিন পাসওয়ার্ড' : 'অ্যাডমিন পাসওয়ার্ড'}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="অ্যাডমিন পাসওয়ার্ড লিখুন"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-sm font-medium text-slate-800"
                >
                  পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <input
                  id="admin-password-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="একই পাসওয়ার্ড পুনরায় লিখুন"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-amber-300" aria-hidden="true" />
              {authSubmitting
                ? 'যাচাই হচ্ছে...'
                : isSetup
                  ? 'পাসওয়ার্ড সেভ করে প্রবেশ করুন'
                  : 'অ্যাডমিন প্যানেলে প্রবেশ করুন'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <section aria-labelledby="admin-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-700">সুরক্ষিত অ্যাডমিন নিয়ন্ত্রণ</p>
          <h2 id="admin-heading" className="mt-0.5 text-2xl font-bold text-slate-900">
            {adminSection === 'applications'
              ? 'ভর্তি আবেদনসমূহ (Admin Panel)'
              : 'অ্যাড পোস্টার স্টুডিও (Admin Ad Maker)'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {adminSection === 'applications'
              ? 'শিক্ষার্থী ও অভিভাবকদের পাঠানো সকল আবেদন এখানে দেখতে ও স্ট্যাটাস আপডেট করতে পারবেন।'
              : 'বিভিন্ন বিজ্ঞাপনের জন্য কাস্টম পোস্টার তৈরি, এডিট, সংরক্ষণ ও এইচডি ডাউনলোড করুন।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {adminSection === 'applications' && (
            <button
              type="button"
              onClick={() => void fetchApplications(adminToken)}
              disabled={appsLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              রিফ্রেশ
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4 text-amber-300" aria-hidden="true" />
            লগআউট
          </button>
        </div>
      </div>

      {/* Admin Sub-Navigation */}
      <div
        role="tablist"
        aria-label="অ্যাডমিন প্যানেল বিভাগ"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4"
      >
        <button
          role="tab"
          type="button"
          aria-selected={adminSection === 'applications'}
          onClick={() => setAdminSection('applications')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            adminSection === 'applications'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          ভর্তি আবেদনসমূহ ({summary.total})
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={adminSection === 'posters'}
          onClick={() => setAdminSection('posters')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            adminSection === 'posters'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
          পোস্টার মেকার স্টুডিও (Ads)
        </button>
      </div>

      {adminSection === 'posters' ? (
        <PosterStudio
          adminToken={adminToken}
          onSessionExpired={() => {
            handleLogout();
            setAuthError('সেশন মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।');
          }}
        />
      ) : (
        <>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => {
            setApplicationsView('active');
            setStatusFilter('all');
          }}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-colors ${
            applicationsView === 'active' && statusFilter === 'all'
              ? 'border-blue-300 bg-blue-50/50'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">মোট সক্রিয় আবেদন</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.total}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setApplicationsView('active');
            setStatusFilter('pending');
          }}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-colors ${
            applicationsView === 'active' && statusFilter === 'pending'
              ? 'border-amber-300 bg-amber-50/60'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">অপেক্ষমাণ</p>
          <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{summary.pending}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setApplicationsView('active');
            setStatusFilter('contacted');
          }}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-colors ${
            applicationsView === 'active' && statusFilter === 'contacted'
              ? 'border-blue-300 bg-blue-50/60'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">যোগাযোগ হয়েছে</p>
          <p className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">{summary.contacted}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setApplicationsView('active');
            setStatusFilter('enrolled');
          }}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-colors ${
            applicationsView === 'active' && statusFilter === 'enrolled'
              ? 'border-emerald-300 bg-emerald-50/60'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">ভর্তি সম্পন্ন</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
            {summary.enrolled}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setApplicationsView('deleted');
            setPendingDeleteId(null);
          }}
          className={`col-span-2 rounded-2xl border p-4 text-left shadow-sm transition-colors sm:col-span-1 ${
            applicationsView === 'deleted'
              ? 'border-rose-300 bg-rose-50/70'
              : 'border-slate-200 bg-white hover:border-rose-200'
          }`}
        >
          <p className="text-xs font-medium text-rose-700">ডিলিট করা আবেদন</p>
          <p className="mt-1 text-2xl font-bold text-rose-700 tabular-nums">{summary.deleted}</p>
        </button>
      </div>

      {/* Unmissable Deleted-Items Alert Banner on Login when deleted records exist */}
      {summary.deleted > 0 && applicationsView === 'active' && (
        <div
          role="status"
          className="flex flex-col gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs font-medium text-rose-900 sm:text-sm">
            <strong>{summary.deleted}টি আবেদন ডিলিট করা হয়েছে।</strong> কী কী আবেদন ও কখন ডিলিট
            হয়েছে তা দেখতে পাশের বাটনে ক্লিক করুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setApplicationsView('deleted');
              setPendingDeleteId(null);
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800 sm:self-auto shrink-0"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            ডিলিট করা আবেদন দেখুন
          </button>
        </div>
      )}

      {/* Active / All / Deleted Switch + Search & Status Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div
          role="tablist"
          aria-label="আবেদন তালিকা ধরন"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              role="tab"
              type="button"
              aria-selected={applicationsView === 'active'}
              onClick={() => setApplicationsView('active')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                applicationsView === 'active'
                  ? 'bg-blue-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              সক্রিয় আবেদন ({summary.total})
            </button>

            <button
              role="tab"
              type="button"
              aria-selected={applicationsView === 'deleted'}
              onClick={() => {
                setApplicationsView('deleted');
                setPendingDeleteId(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                applicationsView === 'deleted'
                  ? 'bg-rose-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-rose-700 hover:bg-rose-50'
              }`}
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              ডিলিট করা আবেদন ({summary.deleted})
            </button>

            <button
              role="tab"
              type="button"
              aria-selected={applicationsView === 'all'}
              onClick={() => {
                setApplicationsView('all');
                setPendingDeleteId(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                applicationsView === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              সব আবেদন ({summary.total + summary.deleted})
            </button>
          </div>

          <p className="text-xs text-slate-500">
            {applicationsView === 'deleted'
              ? 'কোন আবেদন কখন ডিলিট করা হয়েছে তা এখানে স্থায়ীভাবে সংরক্ষিত থাকে।'
              : 'ফোন করে জিজ্ঞাসা করে স্ট্যাটাস ও ফলো-আপ নোট সংরক্ষণ করুন।'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div
            className={`relative ${
              applicationsView !== 'deleted' ? 'sm:col-span-8' : 'sm:col-span-12'
            }`}
          >
            <label htmlFor="admin-app-search" className="sr-only">
              আবেদন খুঁজুন
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-app-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম, বাবার/মায়ের নাম, মোবাইল বা নোট দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          {applicationsView !== 'deleted' && (
            <div className="sm:col-span-4">
              <label htmlFor="admin-status-filter" className="sr-only">
                স্ট্যাটাস ফিল্টার
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'all')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="all">সব স্ট্যাটাস</option>
                <option value="pending">অপেক্ষমাণ</option>
                <option value="contacted">যোগাযোগ হয়েছে</option>
                <option value="enrolled">ভর্তি সম্পন্ন</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {appsError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {appsError}
        </div>
      )}

      {/* Applications List */}
      <div
        data-testid={
          applicationsView === 'deleted'
            ? 'admin-deleted-applications-list'
            : 'admin-applications-list'
        }
        className="space-y-3"
      >
        {appsLoading && applications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            আবেদন লোড হচ্ছে...
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            {applicationsView === 'deleted' ? (
              <History className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            ) : (
              <Inbox className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            )}
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {applicationsView === 'deleted'
                ? 'এখনো কোনো আবেদন ডিলিট করা হয়নি।'
                : summary.total === 0
                  ? 'এখনো কোনো সক্রিয় ভর্তি আবেদন নেই।'
                  : 'নির্বাচিত ফিল্টারে কোনো আবেদন পাওয়া যায়নি।'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {applicationsView === 'deleted'
                ? 'অ্যাডমিন কোনো আবেদন ডিলিট করলে তার সম্পূর্ণ তথ্য ও সময় এখানে দেখা যাবে।'
                : 'শিক্ষার্থী বা অভিভাবক ভর্তি ফরম পূরণ করলে তা এখানে স্বয়ংক্রিয়ভাবে জমা হবে।'}
            </p>
          </div>
        ) : (
          filteredApplications.map((app) => {
            const deleted = isDeletedApplication(app);
            const submittedFormatted = new Date(app.submittedAtIso).toLocaleString('bn-BD', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });
            const deletedFormatted =
              deleted && app.deletedAtIso
                ? new Date(app.deletedAtIso).toLocaleString('bn-BD', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : null;
            const safeTelHref = formatSafeTelHref(app.guardianPhone);
            const isConfirmingDelete = pendingDeleteId === app.id;
            const isUpdating = updatingId === app.id;

            return (
              <article
                key={app.id}
                className={`rounded-2xl border p-5 shadow-sm transition-colors ${
                  deleted
                    ? 'border-rose-200 bg-rose-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900">{app.studentName}</h3>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      {deleted ? (
                        <span className="text-xs font-semibold text-rose-700">
                          ডিলিট করা হয়েছে (আগের স্ট্যাটাস: {APPLICATION_STATUS_LABELS[app.status]})
                        </span>
                      ) : (
                        <span className={`text-xs font-semibold ${STATUS_TEXT_COLORS[app.status]}`}>
                          {APPLICATION_STATUS_LABELS[app.status]}
                        </span>
                      )}
                    </div>

                    <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-slate-700 sm:grid-cols-2">
                      <div>
                        <dt className="inline font-semibold text-slate-900">বাবার নাম: </dt>
                        <dd className="inline">{app.fatherName || 'উল্লেখ নেই'}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">মায়ের নাম: </dt>
                        <dd className="inline">{app.motherName || 'উল্লেখ নেই'}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">মোবাইল নাম্বার: </dt>
                        <dd className="inline font-mono-tabular font-semibold text-slate-900">
                          {app.guardianPhone}
                        </dd>
                      </div>
                      <div className="text-xs text-slate-500 self-center">
                        আবেদনের সময়: {submittedFormatted}
                      </div>
                    </dl>

                    {deletedFormatted && (
                      <p className="text-xs font-semibold text-rose-700">
                        ডিলিট করার সময়: {deletedFormatted}
                      </p>
                    )}

                    {(app.classLevel || app.tuitionMode || app.subjectPreference) && (
                      <p className="text-xs text-slate-500">
                        {app.classLevel ? CLASS_LABELS[app.classLevel] : ''}
                        {app.classLevel && app.tuitionMode ? ' · ' : ''}
                        {app.tuitionMode
                          ? app.tuitionMode === 'home'
                            ? 'বাসায় পড়ানো'
                            : 'ছোট ব্যাচে পড়ানো'
                          : ''}
                        {(app.classLevel || app.tuitionMode) && app.subjectPreference ? ' · ' : ''}
                        {app.subjectPreference ? SUBJECT_PREF_LABELS[app.subjectPreference] : ''}
                      </p>
                    )}

                    {app.notes && (
                      <p className="mt-1 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                        <strong className="text-slate-900">নোট/ঠিকানা:</strong> {app.notes}
                      </p>
                    )}

                    {/* Admin phone follow-up note (editable when active, preserved read-only when deleted) */}
                    {deleted ? (
                      app.adminNote ? (
                        <p className="mt-1 rounded-xl border border-rose-200 bg-white/80 px-3 py-2 text-xs text-slate-700">
                          <strong className="text-slate-900">ফলো-আপ নোট:</strong> {app.adminNote}
                        </p>
                      ) : null
                    ) : (
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <label htmlFor={`note-${app.id}`} className="sr-only">
                          {app.studentName} এর ফলো-আপ নোট
                        </label>
                        <input
                          id={`note-${app.id}`}
                          type="text"
                          maxLength={300}
                          value={noteDrafts[app.id] ?? app.adminNote ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder="ফোনে কথা বলে নোট লিখুন (যেমন: শ্রেণি ৬, শনিবার আসবে)..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-blue-700 focus:bg-white focus:outline-none sm:max-w-md"
                        />
                        <button
                          type="button"
                          disabled={
                            isUpdating ||
                            (noteDrafts[app.id] === undefined && Boolean(app.adminNote))
                          }
                          onClick={() => void handleSaveAdminNote(app.id)}
                          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 shrink-0"
                        >
                          নোট সেভ
                        </button>
                        {savedNoteId === app.id && (
                          <span role="status" className="text-xs font-medium text-emerald-700">
                            সংরক্ষিত
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {safeTelHref && (
                      <a
                        href={safeTelHref}
                        aria-label={`${app.studentName} এর মোবাইল নাম্বার ${app.guardianPhone} এ ফোন করুন`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        ফোন করুন
                      </a>
                    )}

                    {deleted ? (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => void handleRestore(app.id)}
                        aria-label={`${app.studentName} এর আবেদন পুনরুদ্ধার করুন`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        পুনরুদ্ধার করুন
                      </button>
                    ) : (
                      <>
                        <label htmlFor={`status-${app.id}`} className="sr-only">
                          {app.studentName} এর স্ট্যাটাস পরিবর্তন
                        </label>
                        <select
                          id={`status-${app.id}`}
                          aria-label={`${app.studentName} এর স্ট্যাটাস`}
                          value={app.status}
                          disabled={isUpdating}
                          onChange={(e) =>
                            void handleStatusChange(app.id, e.target.value as ApplicationStatus)
                          }
                          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-700 focus:outline-none disabled:opacity-60"
                        >
                          <option value="pending">অপেক্ষমাণ</option>
                          <option value="contacted">যোগাযোগ হয়েছে</option>
                          <option value="enrolled">ভর্তি সম্পন্ন</option>
                        </select>

                        {isConfirmingDelete ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => void handleDelete(app.id)}
                              aria-label={`${app.studentName} এর আবেদন ডিলিট তালিকায় সরান`}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              নিশ্চিত ডিলিট
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(app.id)}
                            aria-label={`${app.studentName} এর আবেদন মুছুন`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            মুছুন
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
        </>
      )}
    </section>
  );
}
