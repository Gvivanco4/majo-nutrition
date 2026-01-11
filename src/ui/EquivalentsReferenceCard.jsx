import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";

const EQUIVALENT_META = {
  vegetables: { label: "Vegetales" },
  fruits: { label: "Frutas" },
  cerealsWithoutFat: { label: "Cereales sin grasa" },
  animalProtein: { label: "Proteína Animal" },
  fatsWithoutProtein: { label: "Grasas sin Proteína" },
  fatsWithProtein: { label: "Grasas con Proteína" },
};

function sumAssigned(meals, key) {
  return meals.reduce(
    (acc, m) => acc + (Number(m.targetEquivalents?.[key]) || 0),
    0
  );
}

function getStatus(consumed, expected) {
  if (consumed === expected) return "ok";
  if (consumed > expected) return "over";
  return "under";
}

function statusUI(status) {
  if (status === "ok") {
    return {
      pill: "Completed",
      pillClass: "bg-green-50 text-green-700 ring-1 ring-green-200",
      barClass: "bg-green-500",
      noteClass: "text-green-700",
    };
  }
  if (status === "over") {
    return {
      pill: "Over",
      pillClass: "bg-red-50 text-red-700 ring-1 ring-red-200",
      barClass: "bg-red-500",
      noteClass: "text-red-700",
    };
  }
  return {
    pill: "Pendiente",
    pillClass: "bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200",
    barClass: "bg-yellow-400",
    noteClass: "text-yellow-800",
  };
}

export default function EquivalentsReferenceCard({ totalEquivalents, meals }) {
  const entries = Object.entries(totalEquivalents ?? {})
    .filter(([, expected]) => Number(expected) > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  return (
    <Card>
      <SectionTitle
        title="Plan equivalents"
        subtitle="Progress per group as you distribute equivalents into meals"
      />

      {entries.length === 0 ? (
        <p className="text-sm text-gray-500">
          No equivalent groups found in this plan.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {entries.map(([key, expectedRaw]) => {
            const expected = Number(expectedRaw) || 0;
            const consumed = sumAssigned(meals ?? [], key);

            const status = getStatus(consumed, expected);
            const ui = statusUI(status);

            const progress =
              expected > 0
                ? Math.min((consumed / expected) * 100, 100)
                : 0;

            const label = EQUIVALENT_META[key]?.label ?? key;

            const delta = consumed - expected; // + = exceeded

            return (
              <div
                key={key}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                {/* top row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {label}
                    </p>
                    <p className="text-xs text-gray-500">
                      {consumed} / {expected}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${ui.pillClass}`}
                  >
                    {ui.pill}
                  </span>
                </div>

                {/* progress */}
                <div className="mt-3">
                  <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className={`h-full transition-all ${ui.barClass}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      {Math.round(progress)}%
                    </p>

                    <p className={`text-xs font-medium ${ui.noteClass}`}>
                      {status === "ok" && "Exact"}
                      {status === "under" &&
                        `Faltan ${expected - consumed}`}
                      {status === "over" && `+${delta} over`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
