"use client";

import { useRef } from "react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onCopy: () => void;
  error?: string | null;
}

export default function InputPanel({ value, onChange, onCopy, error }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCopy = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      onCopy();
    } catch {
      // fallback for older browsers
      textareaRef.current?.select();
      document.execCommand("copy");
      onCopy();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label htmlFor="qr-input" className="block text-sm font-semibold text-gray-700">
          Text or URL
        </label>
        <div className="flex items-center gap-2">
          {value.length > 0 && (
            <span className={`text-xs ${value.length > 3800 ? "text-red-500" : "text-gray-400"}`}>
              {value.length} / 4000
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value.trim()}
            aria-label="Copy input to clipboard"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 disabled:text-gray-300 transition-colors px-2 py-1 rounded hover:bg-indigo-50"
          >
            Copy
          </button>
        </div>
      </div>

      <textarea
        id="qr-input"
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        maxLength={4096}
        placeholder="Enter a URL, text, WiFi information, contact info, or anything else…"
        aria-label="QR code content"
        aria-describedby={error ? "input-error" : undefined}
        className={`w-full px-4 py-3 rounded-xl border text-sm resize-none focus:outline-none focus:ring-2 transition-colors ${
          error
            ? "border-red-300 focus:ring-red-200 bg-red-50"
            : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-300 bg-white"
        }`}
      />

      {error && (
        <p id="input-error" role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
