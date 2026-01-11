import safeArray from "../utils/safeArray";
import { round2, prettyGroupName } from "../utils/round2";

export default function PortionsPreview({ meal, recipe, ingredientCatalog, compact = false }) {
  if (!meal || !recipe) {
    return <div className="text-sm text-gray-600">No hay vista previa disponible.</div>;
  }

  const target = meal.targetEquivalents || {};

  const lines = safeArray(recipe.ingredients)
    .map((x) => {
      const ing = ingredientCatalog.getById(x.ingredientId);
      if (!ing) return null;

      const group = ing.group || "other";
      const eqTarget = Number(target?.[group]) || 0;
      const basePortion = Number(ing.portion) || 0;
      const unit = String(ing.unit || "").trim();
      const amount = basePortion * eqTarget;

      return {
        ingredientId: ing.id,
        ingredient: ing.ingredient,
        group,
        eqTarget,
        basePortion,
        unit,
        amount,
      };
    })
    .filter(Boolean);

  if (lines.length === 0) {
    return <div className="text-sm text-gray-600">La receta no tiene ingredientes válidos.</div>;
  }

  return (
    <div className={compact ? "space-y-1" : "space-y-3"}>
      {lines.map((l) => (
        <div
          key={l.ingredientId}
          className={[
            "flex items-start justify-between gap-3 rounded-xl bg-gray-50",
            compact ? "px-2 py-1.5" : "px-3 py-2",
          ].join(" ")}
        >
          <div className="min-w-0">
            <div className={compact ? "truncate text-[11px] font-semibold text-gray-900" : "truncate text-xs font-semibold text-gray-900"}>
              {l.ingredient}
            </div>
            <div className={compact ? "mt-0.5 text-[10px] text-gray-600" : "mt-1 text-[11px] text-gray-600"}>
              {prettyGroupName(l.group)}
            </div>
          </div>

          <div className="text-right">
            <div className={compact ? "text-[11px] font-semibold text-gray-900" : "text-xs font-semibold text-gray-900"}>
              {round2(l.amount)} {l.unit}
            </div>

            {/* en compacto NO mostramos la línea de multiplicación */}
            {!compact ? (
              <div className="mt-1 text-[11px] text-gray-600">
                {round2(l.eqTarget)} × {round2(l.basePortion)} {l.unit}
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
