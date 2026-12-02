"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import InputPanel from "@/components/InputPanel";
import LogoUploader from "@/components/LogoUploader";
import DownloadSettingsPanel from "@/components/DownloadSettings";
import QRGallery from "@/components/QRGallery";
import EmptyState from "@/components/EmptyState";
import ProgressIndicator from "@/components/ProgressIndicator";
import Toast from "@/components/Toast";
import type { GeneratedQR, DownloadSettings } from "@/types/qr";
import { DEFAULT_DOWNLOAD_SETTINGS } from "@/types/qr";
import { generateAllQRStyles } from "@/qr/qrGenerator";
import { downloadAllAsZip } from "@/utils/zip";
import { validateInput } from "@/utils/validation";

const AdvancedCustomization = dynamic(() => import("@/components/AdvancedCustomization"), { ssr: false });

export default function HomePage() {
  const [inputText, setInputText] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [generatedQRs, setGeneratedQRs] = useState<GeneratedQR[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState(0);
  const [settings, setSettings] = useState<DownloadSettings>(DEFAULT_DOWNLOAD_SETTINGS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setToastKey((k) => k + 1);
  }, []);

  const handleGenerate = useCallback(async () => {
    const error = validateInput(inputText);
    if (error) { setInputError(error); return; }
    setInputError(null);
    setIsGenerating(true);
    setGeneratedQRs([]);
    setProgress({ current: 0, total: 0 });

    try {
      await generateAllQRStyles(
        inputText,
        logoDataUrl,
        settings,
        (qr) => setGeneratedQRs((prev) => [...prev, qr]),
        (total) => setProgress({ current: 0, total })
      );
      // update current counter as items arrive via the callback above
      setGeneratedQRs((prev) => {
        setProgress({ current: prev.length, total: prev.length });
        return prev;
      });
    } catch {
      showToast("Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [inputText, logoDataUrl, settings, showToast]);

  // Keep progress.current in sync as items arrive
  const handleQRGenerated = useCallback((qr: GeneratedQR) => {
    setGeneratedQRs((prev) => [...prev, qr]);
    setProgress((p) => ({ ...p, current: p.current + 1 }));
  }, []);

  const handleGenerateWithProgress = useCallback(async () => {
    const error = validateInput(inputText);
    if (error) { setInputError(error); return; }
    setInputError(null);
    setIsGenerating(true);
    setGeneratedQRs([]);
    setProgress({ current: 0, total: 0 });

    try {
      await generateAllQRStyles(
        inputText,
        logoDataUrl,
        settings,
        handleQRGenerated,
        (total) => setProgress((p) => ({ ...p, total }))
      );
    } catch {
      showToast("Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [inputText, logoDataUrl, settings, handleQRGenerated, showToast]);

  const handleDownloadAll = async () => {
    if (generatedQRs.length === 0 || isDownloadingZip) return;
    setIsDownloadingZip(true);
    showToast("Preparing ZIP…");
    try {
      await downloadAllAsZip(generatedQRs, inputText, logoDataUrl, settings);
    } catch {
      showToast("Failed to create ZIP. Please try again.");
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleRegenerate = () => {
    if (!isGenerating) handleGenerateWithProgress();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 text-base">Stylish QR</span>
          </div>
          <p className="hidden sm:block text-xs text-gray-400 font-medium">
            🔒 Your data never leaves your browser
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        {/* ── Hero ── */}
        <div className="pt-8 pb-6 text-center max-w-2xl mx-auto">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            Stylish QR Code Generator
          </h1>
          <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
            Create beautiful, customizable QR codes with your logo —{" "}
            <span className="text-gray-700 font-medium">completely free</span> and locally in your browser.
          </p>
        </div>

        {/* ── Input card ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-7 mb-4">
          <InputPanel
            value={inputText}
            onChange={setInputText}
            onCopy={() => showToast("Copied!")}
            error={inputError}
          />

          <div className="mt-5 pt-5 border-t border-gray-100">
            <LogoUploader logoDataUrl={logoDataUrl} onLogoChange={setLogoDataUrl} />
          </div>

          <div className="mt-5 pt-5 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Download Settings</p>
            <DownloadSettingsPanel settings={settings} onChange={setSettings} />
          </div>

          {/* Generate / Regenerate */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 pb-1">
            <button
              type="button"
              onClick={handleGenerateWithProgress}
              disabled={isGenerating}
              aria-busy={isGenerating}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 text-white font-semibold py-4 sm:py-3.5 px-6 rounded-xl transition-colors text-sm shadow-sm shadow-indigo-200 min-h-[52px] sm:min-h-0"
            >
              {isGenerating ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating {progress.current} / {progress.total}…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Generate QR Codes
                </>
              )}
            </button>

            {generatedQRs.length > 0 && !isGenerating && (
              <button
                type="button"
                onClick={handleRegenerate}
                className="flex items-center justify-center gap-2 px-5 py-4 sm:py-3.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 min-h-[52px] sm:min-h-0"
                aria-label="Regenerate QR codes"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Regenerate
              </button>
            )}
          </div>
        </div>

        {/* ── Advanced toggle ── */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            aria-expanded={showAdvanced}
          >
            <svg
              className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-90" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Advanced Customization
          </button>

          {showAdvanced && (
            <AdvancedCustomization inputText={inputText} logoDataUrl={logoDataUrl} settings={settings} />
          )}
        </div>

        {/* ── Progress bar ── */}
        {isGenerating && progress.total > 0 && (
          <ProgressIndicator current={progress.current} total={progress.total} />
        )}

        {/* ── Gallery / Empty state ── */}
        {generatedQRs.length > 0 ? (
          <QRGallery
            qrCodes={generatedQRs}
            inputText={inputText}
            logoDataUrl={logoDataUrl}
            settings={settings}
            onDownloadAll={handleDownloadAll}
            isGenerating={isGenerating}
          />
        ) : !isGenerating ? (
          <EmptyState />
        ) : null}

        {/* ── Privacy notice ── */}
        <div className="mt-16 text-center">
          <p className="text-xs text-gray-400">
            🔒 <strong className="text-gray-600">Your data stays in your browser.</strong> QR codes are generated locally and nothing is uploaded.
          </p>
          <p className="text-xs text-gray-400 mt-1">No signup · No tracking · No redirects · No watermark · Free QR generation</p>
          <p className="text-xs text-gray-400 mt-4">
            Built by{" "}
            <span className="font-semibold text-gray-600">Robin</span>
          </p>
        </div>
      </main>

      {toast && <Toast key={toastKey} message={toast} />}
    </div>
  );
}
