import ProgressBar from "./ProgressBar";
import PortionsPreview from "./PortionsPreview";
import Button from "./Button";
import safeArray from "../utils/safeArray";
import { REQUIRED_OPTIONS_PER_MEAL } from "../consts/const";

export default function MealHome({ meal, recipesById, ingredientCatalog, onAddOption, onRemoveOption, onReplaceOption }) {
  const options = safeArray(meal.recipes);
  const count = options.length;

  return (
    <div className="rounded-2xl border border-gray-200 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-gray-900">Paso 2 · Opciones · {meal.mealName}</div>
          <div className="mt-1 text-xs text-gray-600">Necesitas {REQUIRED_OPTIONS_PER_MEAL} opciones para esta comida.</div>
        </div>
        <div className="w-full sm:w-48">
          <ProgressBar value={count} max={REQUIRED_OPTIONS_PER_MEAL} />
          <div className="mt-1 text-right text-xs text-gray-600">
            {count}/{REQUIRED_OPTIONS_PER_MEAL}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {count === 0 ? (
          <div className="text-sm text-gray-600">Aún no hay opciones asignadas.</div>
        ) : (
          options.map((o, idx) => {
            const r = recipesById.get(o.recipeId);
            const title = r?.name || "Receta eliminada / no encontrada";
            const ingredientsCount = safeArray(r?.ingredients).length;

            return (
              <div key={o.optionId} className="rounded-2xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500">Opción {idx + 1}</div>
                    <div className="truncate text-sm font-semibold text-gray-900">{title}</div>
                    <div className="mt-1 text-xs text-gray-600">{ingredientsCount} ingrediente(s)</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
                      onClick={() => onReplaceOption(o.optionId)}
                    >
                      Cambiar
                    </button>
                    <button
                      type="button"
                      className="rounded-lg px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                      onClick={() => onRemoveOption(o.optionId)}
                    >
                      Quitar
                    </button>
                  </div>
                </div>

                {r ? (
                  <div className="mt-3">
                    <PortionsPreview
                      meal={meal}
                      recipe={r}
                      ingredientCatalog={ingredientCatalog}
                      compact
                    />
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4">
        <Button onClick={onAddOption} disabled={count >= REQUIRED_OPTIONS_PER_MEAL}>
          Agregar opción
        </Button>
      </div>
    </div>
  );
}
