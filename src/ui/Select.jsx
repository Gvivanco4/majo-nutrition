export default function Select({
  value,
  onChange,
  options = [],
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="
        w-full rounded-lg border border-gray-300
        px-3 py-2 text-sm
        bg-white
        focus:outline-none focus:ring-2 focus:ring-blue-500
      "
    >
      <option value="" disabled>
        Selecciona una opción
      </option>

      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
