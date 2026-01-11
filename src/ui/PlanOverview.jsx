import { OverviewCard, OverviewRow, prettyEquivalent } from "./OverviewUtils"


export default function PlanOverview({ snapshot }) {
  const { plan, macros, equivalents, meals } = snapshot;

  return (
    <div className="mt-4 space-y-6">

      {/* ── Resumen general ── */}
      <OverviewCard title="Resumen general">
        <OverviewRow label="Calorías">
          {plan.calories} kcal
        </OverviewRow>

        <OverviewRow label="Proteína">
          {macros.final.protein.grams} g
        </OverviewRow>
        <OverviewRow label="Carbohidratos">
          {macros.final.carbs.grams} g
        </OverviewRow>
        <OverviewRow label="Grasas">
          {macros.final.fat.grams} g
        </OverviewRow>
      </OverviewCard>

      {/* ── Equivalentes totales ── */}
      <OverviewCard title="Equivalentes totales">
        {Object.entries(equivalents.total).map(([key, value]) =>
          value !== "" ? (
            <OverviewRow key={key} label={prettyEquivalent(key)}>
              {value}
            </OverviewRow>
          ) : null
        )}
      </OverviewCard>

      {/* ── Comidas ── */}
      <OverviewCard title="Distribución por comida">
        <div className="space-y-4">
          {meals.map((meal, idx) =>
            meal.mealName ? (
              <div key={idx} className="rounded-xl border border-gray-200 p-3">
                <div className="text-sm font-semibold text-gray-900">
                  {meal.mealName}
                </div>

                {meal.targetSummary && (
                  <div className="mt-1 text-xs text-gray-600">
                    {meal.targetSummary}
                  </div>
                )}

                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700">
                  {meal.resolvedRecipes
                    .filter((r) => r.name)
                    .map((r, i) => (
                      <li key={i}>{r.name}</li>
                    ))}
                </ul>
              </div>
            ) : null
          )}
        </div>
      </OverviewCard>

    </div>
  );
}
