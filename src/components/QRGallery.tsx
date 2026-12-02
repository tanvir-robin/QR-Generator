"use client";

import type { GeneratedQR, DownloadSettings } from "@/types/qr";
import QRCard from "./QRCard";
import { STYLE_CATEGORIES } from "@/qr/qrStyles";
import { useState } from "react";

interface Props {
  qrCodes: GeneratedQR[];
  inputText: string;
  logoDataUrl: string | null;
  settings: DownloadSettings;
  onDownloadAll: () => void;
  isGenerating: boolean;
}

export default function QRGallery({ qrCodes, inputText, logoDataUrl, settings, onDownloadAll, isGenerating }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", ...STYLE_CATEGORIES.filter((c) => qrCodes.some((q) => q.style.category === c))];
  const filtered = activeCategory === "All" ? qrCodes : qrCodes.filter((q) => q.style.category === activeCategory);

  return (
    <section aria-label="Generated QR codes">
      {/* Gallery header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Generated QR Codes</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {qrCodes.length} style{qrCodes.length !== 1 ? "s" : ""} generated{isGenerating ? "…" : ""}
          </p>
        </div>

        {!isGenerating && qrCodes.length > 0 && (
          <button
            type="button"
            onClick={onDownloadAll}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download All ZIP
          </button>
        )}
      </div>

      {/* Category filter pills */}
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
        {filtered.map((qr) => (
          <QRCard
            key={qr.style.id}
            qr={qr}
            inputText={inputText}
            logoDataUrl={logoDataUrl}
            settings={settings}
          />
        ))}

        {/* Skeleton cards while generating */}
        {isGenerating &&
          Array.from({ length: Math.max(0, 5 - (filtered.length % 5)) }).map((_, i) => (
            <div key={`sk-${i}`} className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
              <div className="aspect-square skeleton" />
              <div className="p-4 space-y-2">
                <div className="h-3 w-16 skeleton rounded" />
                <div className="h-4 w-24 skeleton rounded" />
                <div className="h-8 skeleton rounded-lg mt-3" />
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}
