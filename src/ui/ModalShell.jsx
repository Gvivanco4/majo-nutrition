export default function ModalShell({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative flex w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl">
        {/* Header (fixed) */}
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-gray-900">
              {title}
            </div>
            <div className="mt-1 text-xs text-gray-500">
              Selecciona ingredientes por categoría.
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-sm text-gray-700 hover:bg-gray-100"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* ✅ Body scrolleable */}
        <div className="max-h-[80vh] overflow-y-auto px-5 py-4">
          {children}
        </div>
      </div>
    </div>
  );
}