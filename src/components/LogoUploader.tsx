"use client";

import { useRef, useState, useCallback } from "react";
import { validateLogo } from "@/utils/validation";
import { processLogoImage } from "@/utils/image";

interface Props {
  logoDataUrl: string | null;
  onLogoChange: (url: string | null) => void;
}

export default function LogoUploader({ logoDataUrl, onLogoChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const processFile = useCallback(async (file: File) => {
    const validationError = validateLogo(file);
    if (validationError) { setError(validationError); return; }
    setError(null);
    setLoading(true);
    try {
      const dataUrl = await processLogoImage(file, 256);
      onLogoChange(dataUrl);
    } catch {
      setError("Failed to process image. Please try another file.");
    } finally {
      setLoading(false);
    }
  }, [onLogoChange]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files?.length) return;
    processFile(files[0]);
  }, [processFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-gray-700">Logo <span className="font-normal text-gray-400">(optional)</span></span>
        {logoDataUrl && (
          <button
            type="button"
            onClick={() => { onLogoChange(null); setError(null); }}
            className="text-xs font-medium text-red-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
            aria-label="Remove logo"
          >
            Remove logo
          </button>
        )}
      </div>

      {logoDataUrl ? (
        <div className="flex items-center gap-4 p-3 rounded-xl border border-gray-200 bg-gray-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoDataUrl}
            alt="Uploaded logo preview"
            className="w-14 h-14 object-contain rounded-lg bg-white border border-gray-100 shadow-sm"
          />
          <div className="text-sm text-gray-600">
            <p className="font-medium text-gray-800">Logo uploaded</p>
            <p className="text-xs text-gray-400 mt-0.5">High error correction will be used automatically.</p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          aria-label="Upload logo image"
          className={`w-full flex flex-col items-center justify-center gap-2 px-4 py-5 rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
            isDragging
              ? "border-indigo-400 bg-indigo-50"
              : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50 bg-white"
          }`}
        >
          {loading ? (
            <span className="text-sm text-indigo-600 font-medium">Processing…</span>
          ) : (
            <>
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-gray-500">
                <span className="font-medium text-indigo-600">Click to upload</span> or drag &amp; drop
              </span>
              <span className="text-xs text-gray-400">PNG, JPG, WEBP — supports transparency</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
