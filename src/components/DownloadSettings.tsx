"use client";

import type { DownloadSettings } from "@/types/qr";

interface Props {
  settings: DownloadSettings;
  onChange: (s: DownloadSettings) => void;
}

const RESOLUTIONS: Array<{ label: string; value: DownloadSettings["resolution"] }> = [
  { label: "512 px", value: 512 },
  { label: "1024 px", value: 1024 },
  { label: "2048 px", value: 2048 },
  { label: "4096 px", value: 4096 },
];

const MARGINS: Array<{ label: string; value: DownloadSettings["margin"] }> = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
];

export default function DownloadSettings({ settings, onChange }: Props) {
  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 items-stretch sm:items-end">
      {/* Resolution */}
      <div className="flex-1 min-w-[140px]">
        <label htmlFor="resolution" className="block text-xs font-semibold text-gray-600 mb-1.5">
          Resolution
        </label>
        <select
          id="resolution"
          value={settings.resolution}
          onChange={(e) => onChange({ ...settings, resolution: Number(e.target.value) as DownloadSettings["resolution"] })}
          className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300"
        >
          {RESOLUTIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Format */}
      <div className="flex-1 min-w-[120px]">
        <label htmlFor="format" className="block text-xs font-semibold text-gray-600 mb-1.5">
          Format
        </label>
        <div className="flex rounded-lg border border-gray-200 overflow-hidden" role="group" aria-label="Download format">
          {(["png", "svg"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onChange({ ...settings, format: f })}
              aria-pressed={settings.format === f}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                settings.format === f
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Margin */}
      <div className="flex-1 min-w-[160px]">
        <label htmlFor="margin" className="block text-xs font-semibold text-gray-600 mb-1.5">
          Quiet Zone
        </label>
        <div className="flex rounded-lg border border-gray-200 overflow-hidden" role="group" aria-label="Quiet zone size">
          {MARGINS.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onChange({ ...settings, margin: m.value })}
              aria-pressed={settings.margin === m.value}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                settings.margin === m.value
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
