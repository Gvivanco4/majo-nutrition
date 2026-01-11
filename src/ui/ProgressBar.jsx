export default function ProgressBar({ value, max }) {
  const v = Math.max(0, Math.min(Number(value) || 0, Number(max) || 1));
  const m = Math.max(1, Number(max) || 1);
  const pct = Math.round((v / m) * 100);

  return (
    <div className="h-2 w-full rounded-full bg-gray-100">
      <div className="h-2 rounded-full bg-gray-900" style={{ width: `${pct}%` }} />
    </div>
  );
}