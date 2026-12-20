import { CheckCircle2, Lock, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { InquiryFormData } from '../types/academy';
import { validateInquiryForm } from '../utils/studyLogic';

interface ApplicationFormProps {
  idPrefix?: string;
  compact?: boolean;
  onOpenAdmin?: () => void;
}

const EMPTY_FORM: InquiryFormData = {
  studentName: '',
  guardianPhone: '',
  fatherName: '',
  motherName: '',
};

export function ApplicationForm({
  idPrefix = 'apply',
  compact = false,
  onOpenAdmin,
}: ApplicationFormProps) {
  const [formData, setFormData] = useState<InquiryFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryFormData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const updateField = (field: keyof InquiryFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateInquiryForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      setJustSubmitted(false);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSubmitError(data.error || 'আবেদন জমা দেওয়া যায়নি। আবার চেষ্টা করুন।');
        setJustSubmitted(false);
        return;
      }

      setJustSubmitted(true);
      setFormData(EMPTY_FORM);
    } catch {
      setSubmitError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      setJustSubmitted(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = compact
    ? 'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/12'
    : 'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/12';

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className={compact ? 'space-y-3' : 'grid grid-cols-1 gap-4 sm:grid-cols-2'}>
        <div>
          <label
            htmlFor={`${idPrefix}-student-name`}
            className="block text-sm font-medium text-slate-800"
          >
            নাম (শিক্ষার্থীর নাম) <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-student-name`}
            type="text"
            required
            value={formData.studentName}
            onChange={(e) => updateField('studentName', e.target.value)}
            placeholder="যেমন: তানভীর আহমেদ"
            className={inputClass}
          />
          {errors.studentName && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.studentName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-guardian-phone`}
            className="block text-sm font-medium text-slate-800"
          >
            মোবাইল নাম্বার <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-guardian-phone`}
            type="tel"
            required
            value={formData.guardianPhone}
            onChange={(e) => updateField('guardianPhone', e.target.value)}
            placeholder="01XXXXXXXXX"
            className={`${inputClass} font-mono-tabular`}
          />
          {errors.guardianPhone && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.guardianPhone}
            </p>
          )}
        </div>
      </div>

      <div className={compact ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'grid grid-cols-1 gap-4 sm:grid-cols-2'}>
        <div>
          <label
            htmlFor={`${idPrefix}-father-name`}
            className="block text-sm font-medium text-slate-800"
          >
            বাবার নাম <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-father-name`}
            type="text"
            required
            value={formData.fatherName}
            onChange={(e) => updateField('fatherName', e.target.value)}
            placeholder="যেমন: মোঃ কামাল হোসেন"
            className={inputClass}
          />
          {errors.fatherName && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.fatherName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-mother-name`}
            className="block text-sm font-medium text-slate-800"
          >
            মায়ের নাম <span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-mother-name`}
            type="text"
            required
            value={formData.motherName}
            onChange={(e) => updateField('motherName', e.target.value)}
            placeholder="যেমন: মোসাঃ রিনা বেগম"
            className={inputClass}
          />
          {errors.motherName && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.motherName}
            </p>
          )}
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          {submitError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            compact ? 'w-full sm:w-auto sm:flex-1' : ''
          }`}
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? 'জমা হচ্ছে...' : 'আবেদন জমা দিন'}
        </button>

        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            অ্যাডমিন লগইন
          </button>
        )}
      </div>

      {justSubmitted && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900 sm:text-sm"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            আপনার আবেদন সফলভাবে জমা হয়েছে! অ্যাডমিন শীঘ্রই আপনার মোবাইল নাম্বারে ফোন দিয়ে
            জিজ্ঞাসা ও নিশ্চিত করবেন।
          </span>
        </div>
      )}
    </form>
  );
}
