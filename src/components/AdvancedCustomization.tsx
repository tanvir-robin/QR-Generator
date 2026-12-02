"use client";

import React, { useEffect, useState } from "react";
import type { CustomOptions, DownloadSettings } from "@/types/qr";
import { DEFAULT_CUSTOM_OPTIONS } from "@/types/qr";
import { generateCustomPreview, downloadQRPNG, downloadQRSVG } from "@/qr/qrGenerator";

const DOT_TYPES = ["square", "rounded", "dots", "classy", "classy-rounded", "extra-rounded"] as const;
const EYE_OUTER = ["square", "extra-rounded", "dot"] as const;
const EYE_INNER = ["square", "dot"] as const;

interface Props {
  inputText: string;
  logoDataUrl: string | null;
  settings: DownloadSettings;
}

type Section = "colors" | "shape" | "gradient" | "logo";

export default function AdvancedCustomization({ inputText, logoDataUrl, settings }: Props) {
  const [opts, setOpts] = useState<CustomOptions>(DEFAULT_CUSTOM_OPTIONS);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [open, setOpen] = useState<Record<Section, boolean>>({
    colors: true, shape: true, gradient: false, logo: false,
  });

  useEffect(() => {
    if (!inputText.trim()) return;
    const timer = setTimeout(async () => {
      setGenerating(true);
      const url = await generateCustomPreview(inputText, logoDataUrl, opts).catch(() => null);
      setPreviewUrl(url);
      setGenerating(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [inputText, logoDataUrl, opts]);

  const set = <K extends keyof CustomOptions>(key: K, val: CustomOptions[K]) =>
    setOpts((prev) => ({ ...prev, [key]: val }));

  const toggle = (s: Section) => setOpen((prev) => ({ ...prev, [s]: !prev[s] }));

  const customStyle = {
    id: "custom", name: "Custom", category: "Custom",
    dotsOptions: { type: opts.dotType, color: opts.foreground },
    cornersSquareOptions: { type: opts.eyeOuterType, color: opts.independentCornerColors ? opts.cornerOuterColor : opts.foreground },
    cornersDotOptions: { type: opts.eyeInnerType, color: opts.independentCornerColors ? opts.cornerInnerColor : opts.foreground },
    backgroundOptions: { color: opts.background },
  };

  return (
    <div className="mt-3 rounded-2xl border border-gray-200 bg-white overflow-hidden">

      {/* ── Colors ── */}
      <SectionHeader title="Colors" isOpen={open.colors} onToggle={() => toggle("colors")} />
      {open.colors && (
        <div className="px-4 pb-4 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <ColorRow label="Foreground" value={opts.foreground} onChange={(v) => set("foreground", v)} />
            <ColorRow label="Background" value={opts.background} onChange={(v) => set("background", v)} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" id="ind-corner" checked={opts.independentCornerColors}
              onChange={(e) => set("independentCornerColors", e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-600" />
            <span className="text-sm text-gray-700">Independent corner colors</span>
          </label>
          {opts.independentCornerColors && (
            <div className="grid grid-cols-2 gap-4">
              <ColorRow label="Eye outer" value={opts.cornerOuterColor} onChange={(v) => set("cornerOuterColor", v)} />
              <ColorRow label="Eye inner" value={opts.cornerInnerColor} onChange={(v) => set("cornerInnerColor", v)} />
            </div>
          )}
        </div>
      )}

      <div className="border-t border-gray-100" />

      {/* ── Shape ── */}
      <SectionHeader title="Shape" isOpen={open.shape} onToggle={() => toggle("shape")} />
      {open.shape && (
        <div className="px-4 pb-4 space-y-5">
          <VisualPicker
            label="Module style"
            value={opts.dotType}
            onChange={(v) => set("dotType", v as CustomOptions["dotType"])}
            options={[
              { value: "square",        label: "Square",        icon: <DotIcon type="square" /> },
              { value: "rounded",       label: "Rounded",       icon: <DotIcon type="rounded" /> },
              { value: "dots",          label: "Dots",          icon: <DotIcon type="dots" /> },
              { value: "classy",        label: "Classy",        icon: <DotIcon type="classy" /> },
              { value: "classy-rounded",label: "Classy Round",  icon: <DotIcon type="classy-rounded" /> },
              { value: "extra-rounded", label: "Extra Round",   icon: <DotIcon type="extra-rounded" /> },
            ]}
          />
          <VisualPicker
            label="Eye outer"
            value={opts.eyeOuterType}
            onChange={(v) => set("eyeOuterType", v as CustomOptions["eyeOuterType"])}
            options={[
              { value: "square",        label: "Square",        icon: <EyeOuterIcon type="square" /> },
              { value: "extra-rounded", label: "Rounded",       icon: <EyeOuterIcon type="extra-rounded" /> },
              { value: "dot",           label: "Circle",        icon: <EyeOuterIcon type="dot" /> },
            ]}
          />
          <VisualPicker
            label="Eye inner"
            value={opts.eyeInnerType}
            onChange={(v) => set("eyeInnerType", v as CustomOptions["eyeInnerType"])}
            options={[
              { value: "square", label: "Square", icon: <EyeInnerIcon type="square" /> },
              { value: "dot",    label: "Dot",    icon: <EyeInnerIcon type="dot" /> },
            ]}
          />
        </div>
      )}

      <div className="border-t border-gray-100" />

      {/* ── Gradient ── */}
      <SectionHeader title="Gradient" isOpen={open.gradient} onToggle={() => toggle("gradient")} />
      {open.gradient && (
        <div className="px-4 pb-4 space-y-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={opts.enableGradient}
              onChange={(e) => set("enableGradient", e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-600" />
            <span className="text-sm text-gray-700">Enable gradient</span>
          </label>
          {opts.enableGradient && (
            <>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Type</p>
                <div className="flex gap-2">
                  {(["linear", "radial"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => set("gradientType", t)}
                      aria-pressed={opts.gradientType === t}
                      className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${opts.gradientType === t ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <ColorRow label="Start color" value={opts.gradientStart} onChange={(v) => set("gradientStart", v)} />
                <ColorRow label="End color" value={opts.gradientEnd} onChange={(v) => set("gradientEnd", v)} />
              </div>
              {opts.gradientType === "linear" && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-2">Direction</p>
                  <div className="flex gap-2">
                    {(["horizontal", "vertical", "diagonal"] as const).map((d) => (
                      <button key={d} type="button" onClick={() => set("gradientDirection", d)}
                        aria-pressed={opts.gradientDirection === d}
                        className={`flex-1 py-2 text-xs rounded-lg border transition-colors ${opts.gradientDirection === d ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                        {d.charAt(0).toUpperCase() + d.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Logo ── */}
      {logoDataUrl && (
        <>
          <div className="border-t border-gray-100" />
          <SectionHeader title="Logo" isOpen={open.logo} onToggle={() => toggle("logo")} />
          {open.logo && (
            <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderField label="Size" value={opts.logoSize} min={0.1} max={0.4} step={0.05}
                format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set("logoSize", v)} />
              <SliderField label="Margin" value={opts.logoMargin} min={0} max={24} step={2}
                format={(v) => `${v}px`} onChange={(v) => set("logoMargin", v)} />
            </div>
          )}
        </>
      )}

      {/* ── Custom Preview ── */}
      {inputText.trim() && (
        <div className="border-t border-gray-100 p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-32 h-32 shrink-0 rounded-xl border border-gray-200 overflow-hidden bg-white flex items-center justify-center shadow-sm">
            {generating ? (
              <div className="w-full h-full skeleton" aria-label="Loading preview" />
            ) : previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Custom QR preview" className="w-full h-full object-contain" />
            ) : (
              <span className="text-xs text-gray-400 text-center px-2">Enter text to preview</span>
            )}
          </div>
          <div className="flex-1 space-y-2 w-full">
            <p className="text-sm font-semibold text-gray-800">Custom Preview</p>
            <p className="text-xs text-gray-400">Updates automatically as you change settings.</p>
            {previewUrl && (
              <div className="flex gap-2 flex-wrap">
                <button type="button" onClick={() => downloadQRPNG(inputText, customStyle, logoDataUrl, settings)}
                  className="text-xs font-semibold px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                  Download PNG
                </button>
                <button type="button" onClick={() => downloadQRSVG(inputText, customStyle, logoDataUrl, settings)}
                  className="text-xs font-semibold px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Download SVG
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function SectionHeader({ title, isOpen, onToggle }: { title: string; isOpen: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} aria-expanded={isOpen}
      className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors min-h-[48px]">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</span>
      <svg className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 cursor-pointer py-1">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 font-mono hidden sm:block">{value}</span>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg cursor-pointer border border-gray-200 p-0.5" aria-label={`${label} color`} />
      </div>
    </label>
  );
}

function SelectField({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <div>
      <label className="block text-sm text-gray-700 mb-1.5">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full text-sm px-3 py-2.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function SliderField({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm text-gray-700">{label}</label>
        <span className="text-xs text-gray-400 font-medium">{format(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 accent-indigo-600" aria-label={label} />
    </div>
  );
}

interface VisualOption { value: string; label: string; icon: React.ReactNode }

function VisualPicker({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: VisualOption[];
}) {
  return (
    <div>
      <p className="text-sm text-gray-700 mb-2 font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            title={opt.label}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all w-[62px] ${
              value === opt.value
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <span className={`w-8 h-8 ${value === opt.value ? "text-indigo-600" : "text-gray-700"}`}>
              {opt.icon}
            </span>
            <span className="text-[9px] font-medium leading-tight text-center">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Shape icons ───────────────────────────────────────────────────────────────

function DotIcon({ type }: { type: string }) {
  const shared = "fill-current";
  if (type === "square") return (
    <svg viewBox="0 0 24 24" className={shared}><rect x="2" y="2" width="8" height="8"/><rect x="14" y="2" width="8" height="8"/><rect x="2" y="14" width="8" height="8"/><rect x="14" y="14" width="8" height="8"/></svg>
  );
  if (type === "rounded") return (
    <svg viewBox="0 0 24 24" className={shared}><rect x="2" y="2" width="8" height="8" rx="2.5"/><rect x="14" y="2" width="8" height="8" rx="2.5"/><rect x="2" y="14" width="8" height="8" rx="2.5"/><rect x="14" y="14" width="8" height="8" rx="2.5"/></svg>
  );
  if (type === "dots") return (
    <svg viewBox="0 0 24 24" className={shared}><circle cx="6" cy="6" r="4"/><circle cx="18" cy="6" r="4"/><circle cx="6" cy="18" r="4"/><circle cx="18" cy="18" r="4"/></svg>
  );
  if (type === "classy") return (
    <svg viewBox="0 0 24 24" className={shared}><path d="M6 2L10 6L6 10L2 6Z"/><path d="M18 2L22 6L18 10L14 6Z"/><path d="M6 14L10 18L6 22L2 18Z"/><path d="M18 14L22 18L18 22L14 18Z"/></svg>
  );
  if (type === "classy-rounded") return (
    <svg viewBox="0 0 24 24" className={shared}><path d="M6 2.5Q6.8 2 7.5 2.8L9.5 4.8Q10.2 5.5 9.5 6.3L7.5 8.3Q6.8 9 6 8.2L4 6.2Q3.3 5.5 4 4.7Z"/><path d="M18 2.5Q18.8 2 19.5 2.8L21.5 4.8Q22.2 5.5 21.5 6.3L19.5 8.3Q18.8 9 18 8.2L16 6.2Q15.3 5.5 16 4.7Z"/><path d="M6 14.5Q6.8 14 7.5 14.8L9.5 16.8Q10.2 17.5 9.5 18.3L7.5 20.3Q6.8 21 6 20.2L4 18.2Q3.3 17.5 4 16.7Z"/><path d="M18 14.5Q18.8 14 19.5 14.8L21.5 16.8Q22.2 17.5 21.5 18.3L19.5 20.3Q18.8 21 18 20.2L16 18.2Q15.3 17.5 16 16.7Z"/></svg>
  );
  // extra-rounded
  return (
    <svg viewBox="0 0 24 24" className={shared}><rect x="2" y="2" width="8" height="8" rx="4"/><rect x="14" y="2" width="8" height="8" rx="4"/><rect x="2" y="14" width="8" height="8" rx="4"/><rect x="14" y="14" width="8" height="8" rx="4"/></svg>
  );
}

function EyeOuterIcon({ type }: { type: string }) {
  if (type === "square") return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="20"/></svg>
  );
  if (type === "extra-rounded") return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="20" rx="7"/></svg>
  );
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/></svg>
  );
}

function EyeInnerIcon({ type }: { type: string }) {
  if (type === "square") return (
    <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12"/></svg>
  );
  return (
    <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg>
  );
}
