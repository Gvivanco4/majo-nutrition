import PortionsPreview from "./PortionsPreview";
import ProgressBar from "./ProgressBar";
import safeArray from "../utils/safeArray";
import { REQUIRED_OPTIONS_PER_MEAL } from "../consts/const";
import { prettyGroupName } from "../utils/round2";



export default function FinalOverviewCard({ meals, recipesById, ingredientCatalog }) {
  const MEAL_KEYS_ORDER = [
    "vegetables",
    "fruits",
    "cerealsWithoutFat",
    "animalProtein",
    "fatsWithoutProtein",
    "fatsWithProtein",
  ];

  function renderMealEquivalents(target = {}) {
    const entries = MEAL_KEYS_ORDER
      .map((k) => [k, Number(target?.[k]) || 0])
      .filter(([, v]) => v > 0);

    if (entries.length === 0) return <span className="text-[11px] text-gray-500">Sin equivalentes</span>;

    return (
      <div className="flex flex-wrap gap-1.5">
        {entries.map(([k, v]) => (
          <span
            key={k}
            className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700"
            title={prettyGroupName(k)}
          >
            {prettyGroupName(k)}: {v}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 p-4">
      <div className="text-sm font-semibold text-gray-900">Paso 5 · Overview final</div>
      <div className="mt-1 text-xs text-gray-600">Compacto por comida, con equivalentes y 4 opciones.</div>

      <div className="mt-4 space-y-3">
        {safeArray(meals).map((m) => {
          const options = safeArray(m.recipes);

          return (
            <div key={m.mealId} className="rounded-2xl border border-gray-200 p-3">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-900">{m.mealName}</div>
                  <div className="mt-1">{renderMealEquivalents(m.targetEquivalents)}</div>
                </div>

                <div className="w-28 shrink-0">
                  <ProgressBar value={options.length} max={REQUIRED_OPTIONS_PER_MEAL} />
                  <div className="mt-1 text-right text-[11px] text-gray-600">
                    {options.length}/{REQUIRED_OPTIONS_PER_MEAL}
                  </div>
                </div>
              </div>

              {/* Options: compact grid */}
              <div className="mt-3 grid grid-cols-1 gap-2 lg:grid-cols-2">
                {options.map((o, idx) => {
                  const r = recipesById.get(o.recipeId);

                  return (
                    <div key={o.optionId} className="rounded-2xl bg-gray-50 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-gray-500">Opción {idx + 1}</div>
                          <div className="truncate text-[12px] font-semibold text-gray-900">
                            {r?.name || "Receta no encontrada"}
                          </div>
                        </div>
                      </div>

                      {r ? (
                        <div className="mt-2">
                          <PortionsPreview meal={m} recipe={r} ingredientCatalog={ingredientCatalog} compact />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
