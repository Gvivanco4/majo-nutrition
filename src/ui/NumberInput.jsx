export default function NumberInput({
  value,
  onChange,
  step = "1",
  min = 0,
  placeholder,
  className = "",
  ...props
}) {
  return (
    <input
      type="number"
      step={step}
      value={value}
      min={min}
      placeholder={placeholder}
      onChange={(e) => {
        const raw = e.target.value;

        if (raw === "") {
          onChange(undefined);
          return;
        }

        const num = Number(raw);
        onChange(Number.isFinite(num) ? num : undefined);
      }}
      className={`
        w-full rounded-lg
        px-3 py-2 text-sm
        border
        focus:outline-none focus:ring-2
        ${className || "border-gray-300 focus:ring-blue-500"}
      `}
      {...props}

    />
  );
}
