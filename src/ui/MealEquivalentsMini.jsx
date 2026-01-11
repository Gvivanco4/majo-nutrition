import { prettyGroupName } from "../utils/round2";

export default function MealEquivalentsMini({ meal }) {
  const t = meal?.targetEquivalents || {};
  const keys = [
    "vegetables",
    "fruits",
    "cerealsWithoutFat",
    "animalProtein",
    "fatsWithoutProtein",
    "fatsWithProtein",
  ];

  const entries = keys
    .map((k) => [k, Number(t[k]) || 0])
    .filter(([, v]) => v > 0);

  if (entries.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-3">
      <div className="text-xs font-semibold text-gray-900">Equivalentes de la comida</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {entries.map(([k, v]) => (
          <span
            key={k}
            className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700"
          >
            {prettyGroupName(k)}: {v}
          </span>
        ))}
      </div>
    </div>
  );
}
