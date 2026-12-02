"use client";

import type { GeneratedQR, DownloadSettings } from "@/types/qr";
import { downloadQRPNG, downloadQRSVG } from "@/qr/qrGenerator";
import { useState } from "react";

interface Props {
  qr: GeneratedQR;
  inputText: string;
  logoDataUrl: string | null;
  settings: DownloadSettings;
}

export default function QRCard({ qr, inputText, logoDataUrl, settings }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      if (settings.format === "svg") {
        await downloadQRSVG(inputText, qr.style, logoDataUrl, settings);
      } else {
        await downloadQRPNG(inputText, qr.style, logoDataUrl, settings);
      }
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      const resp = await fetch(qr.dataUrl);
      const blob = await resp.blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard API not available
    }
  };

  return (
    <article
      className="group flex flex-col rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 overflow-hidden animate-fade-in"
      aria-label={`${qr.style.name} QR code`}
    >
      {/* QR Image */}
      <div className="p-4 bg-gray-50 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qr.dataUrl}
          alt={`${qr.style.name} QR code`}
          className="w-full max-w-[200px] aspect-square object-contain rounded-lg"
          loading="lazy"
        />
      </div>

      {/* Info */}
      <div className="px-4 pt-3 pb-4 flex flex-col gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">{qr.style.category}</p>
          <h3 className="text-sm font-semibold text-gray-900 mt-0.5">{qr.style.name}</h3>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            aria-label={`Download ${qr.style.name}`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-semibold rounded-lg transition-colors min-h-[40px]"
          >
            {downloading ? (
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            )}
            {settings.format.toUpperCase()}
          </button>

          {typeof ClipboardItem !== "undefined" && (
            <button
              type="button"
              onClick={handleCopyImage}
              aria-label={`Copy ${qr.style.name} image`}
              className="py-2.5 px-3 border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium rounded-lg transition-colors min-h-[40px] min-w-[52px]"
            >
              {copied ? "✓" : "Copy"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
