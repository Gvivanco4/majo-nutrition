import RecipeCard from "./ReceipeCard";
import Button from "./Button";
import Chip from "./Chip";
import PortionsPreview from "./PortionsPreview"
import { useMemo } from "react";
import safeArray from "../utils/safeArray";
import { prettyGroupName } from "../utils/round2";
import MealEquivalentsMini from "./MealEquivalentsMini"

function getRecipeGroups(recipe, ingredientCatalog) {
  const groups = new Set();
  safeArray(recipe?.ingredients).forEach((x) => {
    const ing = ingredientCatalog.getById(x.ingredientId);
    if (ing?.group) groups.add(ing.group);
  });
  return groups;
}

function getMealActiveGroups(meal) {
  const groups = new Set();
  const t = meal?.targetEquivalents || {};
  Object.keys(t).forEach((k) => {
    if ((Number(t[k]) || 0) > 0) groups.add(k);
  });
  return groups;
}

/**
 * Regla (estricta y clara):
 * Compatible si los grupos de la receta == grupos activos del meal.
 * - Si la receta trae grupos extra -> incompatible
 * - Si le falta un grupo activo del meal -> incompatible
 */
function checkCompatibility(meal, recipe, ingredientCatalog) {
  const mealGroups = getMealActiveGroups(meal);
  const recipeGroups = getRecipeGroups(recipe, ingredientCatalog);

  const extras = [];
  recipeGroups.forEach((g) => {
    if (!mealGroups.has(g)) extras.push(g);
  });

  const missing = [];
  mealGroups.forEach((g) => {
    if (!recipeGroups.has(g)) missing.push(g);
  });

  const compatible = extras.length === 0 && missing.length === 0;

  let reason = "";
  if (!compatible) {
    if (extras.length) reason += `Trae grupos extra: ${extras.map(prettyGroupName).join(", ")}. `;
    if (missing.length) reason += `Le faltan: ${missing.map(prettyGroupName).join(", ")}.`;
  }

  return { compatible, reason: reason.trim() };
}

export default function AddOptionFlow({
  meal,
  savedRecipes,
  recipesById,
  selectedRecipeId,
  setSelectedRecipeId,
  addStep,
  onBack,
  onContinue,
  onFinish,
  onCreateRecipe,
  onEditRecipe,
  onDeleteRecipe,
  editingOptionId,
  preview,
  mealRecipes,
  ingredientCatalog
}) {
  const alreadyUsedIds = useMemo(() => new Set(safeArray(mealRecipes).map((o) => o.recipeId)), [mealRecipes]);

  return (
    <div className="rounded-2xl border border-gray-200 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-gray-900">
            {editingOptionId ? "Editar opción" : "Agregar opción"} · {meal.mealName}
          </div>
          <div className="mt-1 text-xs text-gray-600">
            {addStep === "PICK_RECIPE"
              ? "Paso 2 · Selecciona (o crea) una receta"
              : "Paso 3 · Vista previa de porciones (automático desde objetivo)"}
          </div>
        </div>

        <Button variant="secondary" onClick={onBack}>
          Volver
        </Button>
      </div>



      {addStep === "PICK_RECIPE" ? (
        <>
          <div className="mt-4">
            <MealEquivalentsMini meal={meal} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {savedRecipes.map((r) => {
              const isUsed = alreadyUsedIds.has(r.id);
              const { compatible, reason } = checkCompatibility(meal, r, ingredientCatalog);

              const disabled = isUsed || !compatible;
              const selected = selectedRecipeId === r.id;

              return (
                <RecipeCard
                  key={r.id}
                  title={r.name || "Sin nombre"}
                  subtitle={
                    <div className="mt-1 space-y-1">
                      <div className="text-xs text-gray-500">
                        {safeArray(r.ingredients).length} ingrediente(s)
                        {isUsed ? " · Ya usada en esta comida" : ""}
                        {!compatible ? " · No compatible" : ""}
                      </div>

                      {!compatible ? (
                        <div className="rounded-lg bg-amber-50 px-2 py-1 text-[11px] text-amber-900">
                          {reason || "No compatible con la comida."}
                        </div>
                      ) : null}
                    </div>
                  }
                  selected={selected}
                  onClick={() => {
                    if (!disabled) setSelectedRecipeId(r.id);
                  }}
                  actions={
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="rounded-lg px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditRecipe(r.id);
                        }}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="rounded-lg px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRecipe(r.id);
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  }
                />
              );
            })}

            {/* always show create card */}
            <RecipeCard
              title="+ Crear nueva receta"
              subtitle="Crea una receta desde ingredientes"
              selected={false}
              onClick={onCreateRecipe}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-gray-600">
              {selectedRecipeId ? (
                <>
                  Receta seleccionada:{" "}
                  <span className="font-semibold text-gray-900">
                    {recipesById.get(selectedRecipeId)?.name || "—"}
                  </span>
                </>
              ) : (
                "Selecciona una receta para continuar."
              )}
            </div>

            <Button onClick={onContinue} disabled={!selectedRecipeId}>
              Continuar
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="mt-4 rounded-2xl border border-gray-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  {preview?.recipe?.name || "Receta"}
                </div>
                <div className="mt-1 text-xs text-gray-600">
                  Porciones calculadas desde el objetivo de la comida.
                </div>
              </div>
              <Chip>{editingOptionId ? "Actualización" : "Nueva opción"}</Chip>
            </div>

            {preview?.missingGroups?.length ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Nota: esta receta no incluye ingrediente para:{" "}
                <span className="font-semibold">
                  {preview.missingGroups.map(prettyGroupName).join(", ")}
                </span>
                .
              </div>
            ) : null}

            <div className="mt-4">
              <PortionsPreview
                meal={meal}
                recipe={preview?.recipe}
                ingredientCatalog={ingredientCatalog}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={onBack}>
              Regresar
            </Button>
            <Button onClick={onFinish}>
              {editingOptionId ? "Actualizar opción" : "Agregar opción"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}