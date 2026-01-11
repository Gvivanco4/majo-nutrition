export default function RecipeCard({ title, subtitle, selected, onClick, actions }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={[
        "w-full cursor-pointer rounded-2xl border p-4 text-left shadow-sm transition",
        selected ? "border-gray-900 bg-white" : "border-gray-200 bg-white hover:shadow-md",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-gray-900">{title}</div>
          {subtitle ? <div className="mt-1 text-xs text-gray-500">{subtitle}</div> : null}
        </div>

        {actions ? (
          <div onClick={(e) => e.stopPropagation()} className="flex shrink-0 items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}