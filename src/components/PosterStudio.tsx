import {
  Check,
  Code2,
  Copy,
  CopyPlus,
  Download,
  FileImage,
  LayoutTemplate,
  Palette,
  PenLine,
  Plus,
  Save,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  PosterAspectRatio,
  PosterDesignConfig,
  PosterPaletteId,
  PosterTemplateId,
  SavedPosterRecord,
} from '../types/academy';
import {
  AD_POSTER_PRESETS,
  POSTER_ASPECT_SPECS,
  POSTER_PALETTES,
  POSTER_TEMPLATES,
  buildAdSocialCaption,
  createDefaultPosterConfig,
} from '../utils/posterLogic';
import { renderAdPosterToCanvas } from '../utils/posterRenderer';
import { buildPosterEmbedHtml } from '../utils/studyLogic';

interface PosterStudioProps {
  adminToken: string;
  onSessionExpired: () => void;
}

type EditorTab = 'design' | 'content' | 'teacher' | 'share';

export function PosterStudio({ adminToken, onSessionExpired }: PosterStudioProps) {
  const [config, setConfig] = useState<PosterDesignConfig>(() => createDefaultPosterConfig());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>('design');

  const [savedPosters, setSavedPosters] = useState<SavedPosterRecord[]>([]);
  const [loadingPosters, setLoadingPosters] = useState(true);
  const [savingPoster, setSavingPoster] = useState(false);
  const [studioStatus, setStudioStatus] = useState<string | null>(null);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'html' | 'caption' | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadSavedPosters = useCallback(async () => {
    setLoadingPosters(true);
    try {
      const res = await fetch('/api/admin/posters', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { posters: SavedPosterRecord[] };
        setSavedPosters(Array.isArray(data.posters) ? data.posters : []);
      }
    } catch {
      // Transient fetch issue handled silently on initial load
    } finally {
      setLoadingPosters(false);
    }
  }, [adminToken, onSessionExpired]);

  useEffect(() => {
    void loadSavedPosters();
  }, [loadSavedPosters]);

  // Re-render live HD canvas whenever config updates
  useEffect(() => {
    if (previewCanvasRef.current) {
      renderAdPosterToCanvas(previewCanvasRef.current, config);
    }
  }, [config]);

  const aspectSpec = POSTER_ASPECT_SPECS[config.aspectRatio];
  const socialCaption = useMemo(() => buildAdSocialCaption(config), [config]);
  const embedSnippet = useMemo(
    () =>
      buildPosterEmbedHtml(
        `https://your-website.com/ads/${config.templateId}.png`,
        config.contactPhone,
      ),
    [config.contactPhone, config.templateId],
  );

  const flashStatus = (msg: string) => {
    setStudioError(null);
    setStudioStatus(msg);
    window.setTimeout(() => {
      setStudioStatus((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleLoadPreset = (presetConfig: PosterDesignConfig) => {
    setEditingId(null);
    setConfig({ ...presetConfig });
    flashStatus(`"${presetConfig.designName}" টেমপ্লেট লোড হয়েছে।`);
  };

  const handleNewBlank = () => {
    setEditingId(null);
    setConfig({
      ...createDefaultPosterConfig(),
      designName: `নতুন বিজ্ঞাপন ${savedPosters.length + 1}`,
    });
    setEditorTab('design');
  };

  const handleEditSaved = (record: SavedPosterRecord) => {
    setEditingId(record.id);
    setConfig({ ...record.config });
    flashStatus(`"${record.config.designName}" এডিটরের জন্য লোড করা হয়েছে।`);
  };

  const handleDuplicateSaved = (record: SavedPosterRecord) => {
    setEditingId(null);
    setConfig({
      ...record.config,
      designName: `${record.config.designName} (কপি)`,
    });
    flashStatus('পোস্টারের কপি তৈরি হয়েছে — প্রয়োজনমতো পরিবর্তন করে সেভ করুন।');
  };

  const handleSavePoster = async (saveAsNew = false) => {
    setStudioError(null);
    const trimmedName = config.designName.trim();
    if (trimmedName.length < 2) {
      setStudioError('পোস্টার সেভ করতে কমপক্ষে ২ অক্ষরের একটি নাম দিন।');
      return;
    }

    setSavingPoster(true);
    try {
      const targetId = saveAsNew ? null : editingId;
      const url = targetId
        ? `/api/admin/posters/${encodeURIComponent(targetId)}`
        : '/api/admin/posters';
      const method = targetId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(config),
      });

      if (res.status === 401) {
        onSessionExpired();
        return;
      }

      const data = (await res.json()) as { poster?: SavedPosterRecord; error?: string };
      if (!res.ok || !data.poster) {
        setStudioError(data.error || 'পোস্টার সংরক্ষণ করা যায়নি।');
        return;
      }

      const saved = data.poster;
      if (targetId) {
        setSavedPosters((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        flashStatus(`"${saved.config.designName}" সফলভাবে আপডেট হয়েছে।`);
      } else {
        setSavedPosters((prev) => [saved, ...prev]);
        setEditingId(saved.id);
        flashStatus(`"${saved.config.designName}" সংরক্ষিত তালিকায় যুক্ত হয়েছে।`);
      }
    } catch {
      setStudioError('সার্ভারের সাথে সংযোগ পাওয়া যায়নি।');
    } finally {
      setSavingPoster(false);
    }
  };

  const handleDeletePoster = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/posters/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (res.ok) {
        setSavedPosters((prev) => prev.filter((p) => p.id !== id));
        if (editingId === id) {
          setEditingId(null);
        }
        setPendingDeleteId(null);
        flashStatus('সংরক্ষিত পোস্টার মুছে ফেলা হয়েছে।');
      }
    } catch {
      setStudioError('পোস্টার মুছে ফেলা যায়নি।');
    }
  };

  const handleDownload = (format: 'png' | 'jpeg') => {
    const canvas = previewCanvasRef.current ?? document.createElement('canvas');
    renderAdPosterToCanvas(canvas, config);
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.95);
    const link = document.createElement('a');
    const slug = config.templateId;
    link.download = `zakaria-academy-${slug}-${config.aspectRatio}.${format === 'png' ? 'png' : 'jpg'}`;
    link.href = dataUrl;
    link.click();
    flashStatus(`${format.toUpperCase()} এইচডি বিজ্ঞাপন ডাউনলোড শুরু হয়েছে (${aspectSpec.ratioLabel})।`);
  };

  const handleCopy = async (text: string, key: 'html' | 'caption') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in headless/restricted environments
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const updateBullet = (field: 'mathBullets' | 'englishBullets', index: number, value: string) => {
    setConfig((prev) => {
      const next = [...prev[field]];
      next[index] = value;
      return { ...prev, [field]: next };
    });
  };

  const updateHighlight = (index: number, value: string) => {
    setConfig((prev) => {
      const next = [...prev.highlights];
      next[index] = value;
      return { ...prev, highlights: next };
    });
  };

  return (
    <div className="space-y-6" data-testid="admin-poster-studio">
      {/* Top Bar: Quick Presets & Saved Ad Designs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              বিজ্ঞাপন টেমপ্লেট ও সংরক্ষিত পোস্টার লাইব্রেরি
            </h3>
            <p className="text-xs text-slate-600">
              যেকোনো প্রস্তুত টেমপ্লেট বেছে নিন অথবা নিজের তৈরি সেভ করা পোস্টার পুনরায় এডিট করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={handleNewBlank}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            নতুন পোস্টার ড্রাফট
          </button>
        </div>

        {/* 4 Quick Ad Presets */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AD_POSTER_PRESETS.map((preset) => {
            const isSelected =
              !editingId &&
              config.templateId === preset.config.templateId &&
              config.aspectRatio === preset.config.aspectRatio &&
              config.paletteId === preset.config.paletteId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.config)}
                className={`rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700/20'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{preset.nameBn}</span>
                  <Sparkles className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-1 text-[11px] text-slate-600">{preset.descriptionBn}</p>
              </button>
            );
          })}
        </div>

        {/* Saved Ad Gallery */}
        <div className="mt-5 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700">
              আপনার সংরক্ষিত বিজ্ঞাপনসমূহ ({savedPosters.length})
            </h4>
            {loadingPosters && (
              <span className="text-[11px] text-slate-500">লোড হচ্ছে...</span>
            )}
          </div>

          {savedPosters.length === 0 && !loadingPosters ? (
            <p className="mt-2 text-xs text-slate-500">
              এখনো কোনো পোস্টার সেভ করা হয়নি। নিচে ডিজাইন সম্পাদনা করে “ডিজাইন সেভ করুন” চাপুন।
            </p>
          ) : (
            <div
              data-testid="saved-posters-list"
              className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
            >
              {savedPosters.map((item) => {
                const isActive = editingId === item.id;
                const isConfirming = pendingDeleteId === item.id;
                const tmplLabel =
                  POSTER_TEMPLATES.find((t) => t.id === item.config.templateId)?.labelBn ||
                  item.config.templateId;
                const ratioLabel = POSTER_ASPECT_SPECS[item.config.aspectRatio].labelBn;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                      isActive
                        ? 'border-blue-700 bg-blue-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.config.designName}</p>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        {tmplLabel} · {ratioLabel} · {item.config.mainHeadline}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditSaved(item)}
                        aria-label={`${item.config.designName} এডিট করুন`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        <PenLine className="h-3 w-3" aria-hidden="true" />
                        এডিট করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateSaved(item)}
                        aria-label={`${item.config.designName} ডুপ্লিকেট করুন`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <CopyPlus className="h-3 w-3" aria-hidden="true" />
                        কপি
                      </button>

                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleDeletePoster(item.id)}
                            aria-label={`${item.config.designName} নিশ্চিত মুছুন`}
                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-700"
                          >
                            নিশ্চিত মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
                          >
                            বাতিল
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(item.id)}
                          aria-label={`${item.config.designName} মুছুন`}
                          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          মুছুন
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Editor + Sticky Live Canvas Preview */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Modular Editor Controls */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          {/* Sub-tabs */}
          <div
            role="tablist"
            aria-label="পোস্টার এডিটর বিভাগ"
            className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4"
          >
            {(
              [
                { id: 'design', label: '১. ডিজাইন ও সাইজ', icon: LayoutTemplate },
                { id: 'content', label: '২. শিরোনাম ও বিষয়', icon: PenLine },
                { id: 'teacher', label: '৩. শিক্ষক ও যোগাযোগ', icon: Palette },
                { id: 'share', label: '৪. ক্যাপশন ও এম্বেড', icon: Share2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = editorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setEditorTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-5">
            {editorTab === 'design' && (
              <>
                <div>
                  <label
                    htmlFor="poster-design-name"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    বিজ্ঞাপন ডিজাইনের নাম
                  </label>
                  <input
                    id="poster-design-name"
                    type="text"
                    value={config.designName}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, designName: e.target.value }))
                    }
                    placeholder="যেমন: সপ্তম শ্রেণি নতুন ব্যাচ অ্যাড"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                {/* Template Style */}
                <div>
                  <span className="block text-sm font-semibold text-slate-800">
                    পোস্টার লেআউট টেমপ্লেট (৪টি স্টাইল)
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {POSTER_TEMPLATES.map((tmpl) => {
                      const active = config.templateId === tmpl.id;
                      return (
                        <button
                          key={tmpl.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, templateId: tmpl.id }))
                          }
                          className={`rounded-xl border p-3 text-left transition-all ${
                            active
                              ? 'border-blue-700 bg-blue-50 text-blue-950 ring-1 ring-blue-700/20'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-sm font-bold">{tmpl.labelBn}</p>
                          <p className="text-xs text-slate-600">{tmpl.subtitleBn}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <span className="block text-sm font-semibold text-slate-800">
                    বিজ্ঞাপনের সাইজ / রেশিও
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {(Object.keys(POSTER_ASPECT_SPECS) as PosterAspectRatio[]).map((ratioKey) => {
                      const spec = POSTER_ASPECT_SPECS[ratioKey];
                      const active = config.aspectRatio === ratioKey;
                      return (
                        <button
                          key={ratioKey}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, aspectRatio: ratioKey }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-blue-700 bg-blue-50 text-blue-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-xs font-bold">{spec.labelBn}</p>
                          <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                            {spec.ratioLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Palette */}
                <div>
                  <span className="block text-sm font-semibold text-slate-800">
                    রঙের প্যালেট
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(Object.keys(POSTER_PALETTES) as PosterPaletteId[]).map((palKey) => {
                      const pal = POSTER_PALETTES[palKey];
                      const active = config.paletteId === palKey;
                      return (
                        <button
                          key={palKey}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setConfig((prev) => ({ ...prev, paletteId: palKey }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-blue-700 bg-blue-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-xs font-bold text-slate-800">{pal.labelBn}</span>
                          <span className="flex items-center gap-1" aria-hidden="true">
                            <span
                              className="h-4 w-4 rounded-full border border-slate-300"
                              style={{ backgroundColor: pal.primary }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-slate-300"
                              style={{ backgroundColor: pal.secondary }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-slate-300"
                              style={{ backgroundColor: pal.accent }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Visual Element Toggles */}
                <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-4">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showAcademicCrest}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, showAcademicCrest: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    একাডেমিক বই-সূর্য লোগো দেখাও
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showQrLinkBadge}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, showQrLinkBadge: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    অনলাইন সাপোর্ট ব্যাজ দেখাও
                  </label>
                </div>
              </>
            )}

            {editorTab === 'content' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="poster-promo-hook"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      উপরের হুক লাইন
                    </label>
                    <input
                      id="poster-promo-hook"
                      type="text"
                      value={config.promoHook}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, promoHook: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poster-offer-badge"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      অফার ব্যাজ (ডান পাশে)
                    </label>
                    <input
                      id="poster-offer-badge"
                      type="text"
                      value={config.offerBadge}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, offerBadge: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="poster-main-headline"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      প্রধান শিরোনাম (শ্রেণি/ব্যাচ)
                    </label>
                    <input
                      id="poster-main-headline"
                      type="text"
                      value={config.mainHeadline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, mainHeadline: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poster-subject-banner"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      বিষয় হাইলাইট ব্যানার
                    </label>
                    <input
                      id="poster-subject-banner"
                      type="text"
                      value={config.subjectBanner}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, subjectBanner: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="poster-tagline"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      মূল ট্যাগলাইন
                    </label>
                    <input
                      id="poster-tagline"
                      type="text"
                      value={config.tagline}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poster-batch-note"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      ব্যাচ ও ভর্তি অফার লাইন
                    </label>
                    <input
                      id="poster-batch-note"
                      type="text"
                      value={config.batchOfferNote}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, batchOfferNote: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Math & English Card Editors */}
                <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                  <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
                    <label
                      htmlFor="poster-math-title"
                      className="block text-xs font-bold text-blue-900"
                    >
                      বাম কার্ড: গণিত অংশ
                    </label>
                    <input
                      id="poster-math-title"
                      type="text"
                      value={config.mathTitle}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, mathTitle: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                    />
                    {config.mathBullets.map((b, idx) => (
                      <input
                        key={`math-b-${idx}`}
                        type="text"
                        aria-label={`গণিত পয়েন্ট ${idx + 1}`}
                        value={b}
                        onChange={(e) => updateBullet('mathBullets', idx, e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                      />
                    ))}
                    <input
                      type="text"
                      aria-label="গণিত স্লোগান"
                      value={config.mathMotto}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, mathMotto: e.target.value }))
                      }
                      className="w-full rounded-lg border border-blue-200 bg-blue-50/50 px-2.5 py-1.5 text-xs font-semibold text-blue-900"
                    />
                  </div>

                  <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
                    <label
                      htmlFor="poster-eng-title"
                      className="block text-xs font-bold text-emerald-900"
                    >
                      ডান কার্ড: ইংরেজি অংশ
                    </label>
                    <input
                      id="poster-eng-title"
                      type="text"
                      value={config.englishTitle}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, englishTitle: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                    />
                    {config.englishBullets.map((b, idx) => (
                      <input
                        key={`eng-b-${idx}`}
                        type="text"
                        aria-label={`ইংরেজি পয়েন্ট ${idx + 1}`}
                        value={b}
                        onChange={(e) => updateBullet('englishBullets', idx, e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                      />
                    ))}
                    <input
                      type="text"
                      aria-label="ইংরেজি স্লোগান"
                      value={config.englishMotto}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, englishMotto: e.target.value }))
                      }
                      className="w-full rounded-lg border border-emerald-200 bg-emerald-50/50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900"
                    />
                  </div>
                </div>
              </>
            )}

            {editorTab === 'teacher' && (
              <>
                <div>
                  <span className="block text-xs font-semibold text-slate-800">
                    ৩টি বিশেষ সুবিধা (Highlights Strip)
                  </span>
                  <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {config.highlights.map((hl, idx) => (
                      <input
                        key={`hl-${idx}`}
                        type="text"
                        aria-label={`বৈশিষ্ট্য ${idx + 1}`}
                        value={hl}
                        onChange={(e) => updateHighlight(idx, e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="poster-teacher-name"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      শিক্ষকের নাম
                    </label>
                    <input
                      id="poster-teacher-name"
                      type="text"
                      value={config.teacherName}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, teacherName: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poster-contact-phone"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      যোগাযোগ নম্বর
                    </label>
                    <input
                      id="poster-contact-phone"
                      type="text"
                      value={config.contactPhone}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, contactPhone: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="poster-teacher-role"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    পদবি ও অভিজ্ঞতা
                  </label>
                  <input
                    id="poster-teacher-role"
                    type="text"
                    value={config.teacherRole}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, teacherRole: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="poster-teacher-edu"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    শিক্ষাগত যোগ্যতা
                  </label>
                  <input
                    id="poster-teacher-edu"
                    type="text"
                    value={config.teacherEducation}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, teacherEducation: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="poster-footer-callout"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    নিচের ফুটার কলআউট বার্তা
                  </label>
                  <input
                    id="poster-footer-callout"
                    type="text"
                    value={config.footerCallout}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, footerCallout: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </>
            )}

            {editorTab === 'share' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Share2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      অ্যাড ক্যাপশন (ফেসবুক ও হোয়াটসঅ্যাপ)
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(socialCaption, 'caption')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      {copiedKey === 'caption' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          কপি হয়েছে
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          ক্যাপশন কপি
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800">
                    {socialCaption}
                  </pre>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      ওয়েবসাইট এম্বেড কোড (HTML)
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(embedSnippet, 'html')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      {copiedKey === 'html' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          কোড কপি হয়েছে
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          HTML কপি
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono-tabular text-[11px] text-slate-800">
                    {embedSnippet}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Sticky Live HD Preview & Export Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">লাইভ এইচডি প্রিভিউ</p>
              <p className="font-mono-tabular text-[11px] text-slate-500">
                {aspectSpec.labelBn} · {aspectSpec.ratioLabel}
              </p>
            </div>
            {editingId && (
              <span className="text-[11px] font-semibold text-blue-700">
                এডিটিং: সেভকৃত পোস্টার
              </span>
            )}
          </div>

          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-3">
            <canvas
              ref={previewCanvasRef}
              data-testid="admin-poster-canvas"
              aria-label="লাইভ এড পোস্টার প্রিভিউ"
              className="max-h-[460px] w-auto rounded-lg shadow-md"
            />
          </div>

          {studioError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {studioError}
            </div>
          )}

          {studioStatus && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
            >
              {studioStatus}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={savingPoster}
              onClick={() => void handleSavePoster(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {savingPoster
                ? 'সংরক্ষণ হচ্ছে...'
                : editingId
                  ? 'পরিবর্তন আপডেট করুন'
                  : 'ডিজাইন সেভ করুন'}
            </button>

            {editingId ? (
              <button
                type="button"
                disabled={savingPoster}
                onClick={() => void handleSavePoster(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <CopyPlus className="h-4 w-4" aria-hidden="true" />
                নতুন কপি সেভ
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleDownload('png')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Download className="h-4 w-4 text-amber-300" aria-hidden="true" />
                PNG ডাউনলোড
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => handleDownload('png')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                PNG ডাউনলোড
              </button>
            )}
            <button
              type="button"
              onClick={() => handleDownload('jpeg')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 ${
                editingId ? '' : 'col-span-2'
              }`}
            >
              <FileImage className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              হাই-রেস JPG ডাউনলোড (Ads Ready)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
