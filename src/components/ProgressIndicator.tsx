interface Props {
  current: number;
  total: number;
}

export default function ProgressIndicator({ current, total }: Props) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="mb-6" role="status" aria-live="polite" aria-label={`Generating QR codes: ${current} of ${total}`}>
      <div className="flex items-center justify-between mb-2 text-sm">
        <span className="font-medium text-gray-700">Generating {total} QR styles…</span>
        <span className="text-gray-500 font-semibold tabular-nums">{current} / {total}</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
