import { useEffect, useMemo, useRef, useState } from "react";

import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Button from "../ui/Button";
import InlineError from "../ui/InlineError";
import Chip from "../ui/Chip";
import ProgressBar from "../ui/ProgressBar";
import ModalShell from "../ui/ModalShell";
import AddOptionFlow from "../ui/AddOptionFlow";
import FinalOverviewCard from "../ui/FinalOverviewCard";
import MealHome from "../ui/MealHome";
import { REQUIRED_OPTIONS_PER_MEAL } from "../consts/const";

import {
  buildRecipe,
  assignRecipeToMeal,
} from "../domain/entities/index";

import safeArray from "../utils/safeArray";
import { prettyGroupName, round2 } from "../utils/round2";

import {
  getSavedRecipes,
  saveRecipe,
  updateRecipe,
  deleteRecipe,
  importRecipesFromJson,
  exportRecipesToJson,
} from "../infrastructure/recipeRepository";


export default function StepRecipes({ domain, setDomain, safeRun, error }) {
  const mealDistribution = domain?.mealDistribution;
  const ingredientCatalog = domain?.ingredientCatalog;

  const fileInputRef = useRef(null);

  // library
  const [savedRecipes, setSavedRecipes] = useState([]);

  // guided flow
  const [selectedMealId, setSelectedMealId] = useState(null);
  const [flowMode, setFlowMode] = useState("MEAL_HOME"); // MEAL_HOME | ADD_FLOW | FINAL_OVERVIEW
  const [addStep, setAddStep] = useState("PICK_RECIPE"); // PICK_RECIPE | PREVIEW
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [editingOptionId, setEditingOptionId] = useState(null); // if set => replace recipe for existing option

  // local errors
  const [localErr, setLocalErr] = useState(null);

  // recipe modal
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [recipeModalMode, setRecipeModalMode] = useState("create"); // create | edit
  const [editingRecipeId, setEditingRecipeId] = useState(null);
  const [recipeModalErr, setRecipeModalErr] = useState(null);
  const [draftName, setDraftName] = useState("");
  // [{ ingredientId, group }]
  const [draftIngredients, setDraftIngredients] = useState([]);

  /* ---------- guards ---------- */

  if (!mealDistribution || !ingredientCatalog) {
    return (
      <Card>
        <SectionTitle title="Recetas" subtitle="Primero completa la distribución por comidas" />
      </Card>
    );
  }

  const meals = safeArray(mealDistribution.meals);

  /* ---------- derived ---------- */

  const selectedMeal = useMemo(() => {
    if (!selectedMealId) return null;
    return meals.find((m) => m.mealId === selectedMealId) || null;
  }, [meals, selectedMealId]);

  const allowedGroupsForMeal = useMemo(() => {
  const t = selectedMeal?.targetEquivalents || {};
  const set = new Set();

  Object.keys(t).forEach((k) => {
    if ((Number(t[k]) || 0) > 0) set.add(k);
  });

  return set; // Set<string>
}, [selectedMeal]);


  const recipesById = useMemo(() => {
    const map = new Map();
    safeArray(savedRecipes).forEach((r) => map.set(r.id, r));
    return map;
  }, [savedRecipes]);

  const allMealsComplete = useMemo(() => {
    if (meals.length === 0) return false;
    return meals.every((m) => safeArray(m.recipes).length >= REQUIRED_OPTIONS_PER_MEAL);
  }, [meals]);

  const completedMealsCount = useMemo(() => {
    return meals.filter((m) => safeArray(m.recipes).length >= REQUIRED_OPTIONS_PER_MEAL).length;
  }, [meals]);

  useEffect(() => {
    // auto switch to final overview when complete
    if (allMealsComplete) setFlowMode("FINAL_OVERVIEW");
  }, [allMealsComplete]);

  /* ---------- load recipes ---------- */

  function refreshSavedRecipes() {
    const data = safeRun?.(() => getSavedRecipes()) ?? [];
    const list = Array.isArray(data) ? data : [];
    setSavedRecipes(list);

    setDomain((d) => ({
    ...d,
    recipes: list,
  }));
  }

   

  useEffect(() => {
    refreshSavedRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================
     meal mutations
     ========================= */

  function commitUpdatedMeal(updatedMeal) {
    setDomain((d) => {
      if (!d.mealDistribution) return d;
      const nextMeals = safeArray(d.mealDistribution.meals).map((m) =>
        m.mealId === updatedMeal.mealId ? updatedMeal : m
      );

      return {
        ...d,
        mealDistribution: {
          ...d.mealDistribution,
          meals: nextMeals,
        },
      };
    });
  }

  function removeOptionFromMeal({ meal, optionId }) {
    const next = {
      ...meal,
      recipes: safeArray(meal.recipes).filter((o) => o.optionId !== optionId),
    };
    commitUpdatedMeal(next);
  }

  function replaceOptionRecipe({ meal, optionId, recipeId }) {
    const next = {
      ...meal,
      recipes: safeArray(meal.recipes).map((o) => (o.optionId === optionId ? { ...o, recipeId } : o)),
    };
    commitUpdatedMeal(next);
  }

  /* =========================
     guided flow actions
     ========================= */

  function resetAddFlow() {
    setSelectedRecipeId(null);
    setEditingOptionId(null);
    setAddStep("PICK_RECIPE");
  }

  function handleSelectMeal(mealId) {
    setLocalErr(null);
    setSelectedMealId(mealId);

    // if you switch meals mid-flow, reset to keep it unconfusing
    setFlowMode("MEAL_HOME");
    resetAddFlow();
  }

  function startAddOption() {
    setLocalErr(null);
    if (!selectedMeal) return;

    if (safeArray(selectedMeal.recipes).length >= REQUIRED_OPTIONS_PER_MEAL) {
      setLocalErr(`La comida "${selectedMeal.mealName}" ya tiene ${REQUIRED_OPTIONS_PER_MEAL}/${REQUIRED_OPTIONS_PER_MEAL}.`);
      return;
    }

    setFlowMode("ADD_FLOW");
    setAddStep("PICK_RECIPE");
    setSelectedRecipeId(null);
    setEditingOptionId(null);
  }

  function startReplaceOption(optionId) {
    setLocalErr(null);
    if (!selectedMeal) return;

    setFlowMode("ADD_FLOW");
    setAddStep("PICK_RECIPE");
    setSelectedRecipeId(null);
    setEditingOptionId(optionId);
  }

  function continueToPreview() {
    setLocalErr(null);

    if (!selectedMeal) {
      setLocalErr("Selecciona una comida.");
      return;
    }
    if (!selectedRecipeId) {
      setLocalErr("Selecciona una receta o crea una nueva.");
      return;
    }

    // rule: do not allow duplicates in same meal
    const alreadyUsed = safeArray(selectedMeal.recipes).some((o) => o.recipeId === selectedRecipeId);
    if (alreadyUsed) {
      setLocalErr("Esta receta ya está asignada en esta comida. Elige otra.");
      return;
    }

    setAddStep("PREVIEW");
  }

  function finishAddOrReplace() {
    setLocalErr(null);

    if (!selectedMeal) {
      setLocalErr("Selecciona una comida.");
      return;
    }
    if (!selectedRecipeId) {
      setLocalErr("Selecciona una receta.");
      return;
    }

    const alreadyUsed = safeArray(selectedMeal.recipes).some((o) => o.recipeId === selectedRecipeId);
    if (alreadyUsed) {
      setLocalErr("Esta receta ya está asignada en esta comida. Elige otra.");
      return;
    }

    // Replace existing option
    if (editingOptionId) {
      replaceOptionRecipe({ meal: selectedMeal, optionId: editingOptionId, recipeId: selectedRecipeId });
      setFlowMode("MEAL_HOME");
      resetAddFlow();
      return;
    }

    // Add new option via domain
    const updatedMeal = safeRun?.(() =>
      assignRecipeToMeal({
        meal: selectedMeal,
        recipeId: selectedRecipeId,
      })
    );
    if (!updatedMeal) return;

    commitUpdatedMeal(updatedMeal);
    setFlowMode("MEAL_HOME");
    resetAddFlow();
  }

  /* =========================
     import / export
     ========================= */

  function triggerImport() {
    setLocalErr(null);
    fileInputRef.current?.click();
  }

  async function handleImportFileChange(e) {
    setLocalErr(null);
    const file = e.target.files?.[0];
    e.target.value = ""; // allow same file again
    if (!file) return;

    try {
      await safeRun?.(() => importRecipesFromJson(file));
      refreshSavedRecipes();
    } catch (err) {
      setLocalErr(err?.message || "No se pudo importar el JSON.");
    }
  }

  function handleExport() {
    setLocalErr(null);
    safeRun?.(() => exportRecipesToJson());
  }

  /* =========================
     recipe modal: open/close
     ========================= */

  function openCreateRecipeModal() {
    setRecipeModalErr(null);
    setRecipeModalMode("create");
    setEditingRecipeId(null);
    setDraftName("");
    setDraftIngredients([]);
    setIsRecipeModalOpen(true);
  }

  function openEditRecipeModal(recipeId) {
    const r = recipesById.get(recipeId);
    if (!r) return;

    const nextDraft = safeArray(r.ingredients)
      .map((x) => {
        const ing = ingredientCatalog.getById(x.ingredientId);
        if (!ing) return null;
        return { ingredientId: ing.id, group: ing.group };
      })
      .filter(Boolean);

    setRecipeModalErr(null);
    setRecipeModalMode("edit");
    setEditingRecipeId(recipeId);
    setDraftName(r.name || "");
    setDraftIngredients(nextDraft);
    setIsRecipeModalOpen(true);
  }

  function closeRecipeModal() {
    setIsRecipeModalOpen(false);
  }

  /* =========================
     ingredient selection (modal)
     - 1 ingredient per group
     ========================= */

  const ingredientsGrouped = useMemo(() => {
  const list = ingredientCatalog?.getAll?.() ?? [];

  const by = {};
  list.forEach((ing) => {
    const group = ing.group || "other";

    // ✅ si hay meal seleccionada, solo grupos activos
    if (selectedMeal && !allowedGroupsForMeal.has(group)) return;

    if (!by[group]) by[group] = [];
    by[group].push(ing);
  });

  Object.keys(by).forEach((g) => {
    by[g].sort((a, b) =>
      String(a.ingredient || "").localeCompare(String(b.ingredient || ""))
    );
  });

  return by;
}, [ingredientCatalog, selectedMeal, allowedGroupsForMeal]);


  function draftHasIngredient(ingredientId) {
    return draftIngredients.some((x) => x.ingredientId === ingredientId);
  }

  function draftHasGroup(group) {
    return draftIngredients.some((x) => x.group === group);
  }

  function addIngredientToDraft(ingredientId) {
    setRecipeModalErr(null);

    const ing = ingredientCatalog.getById(ingredientId);
    if (!ing) return;

    setDraftIngredients((prev) => {
      // no duplicates
      if (prev.some((x) => x.ingredientId === ingredientId)) return prev;

      // enforce: only one ingredient per group
      if (prev.some((x) => x.group === ing.group)) {
        setRecipeModalErr(`Solo puedes elegir 1 ingrediente en "${prettyGroupName(ing.group)}".`);
        return prev;
      }

      return [...prev, { ingredientId: ing.id, group: ing.group }];
    });
  }

  function removeIngredientFromDraft(ingredientId) {
    setDraftIngredients((prev) => prev.filter((x) => x.ingredientId !== ingredientId));
  }

  /* =========================
     recipe save / delete
     ========================= */

  function validateRecipeDraft() {
    const name = String(draftName || "").trim();
    if (!name) throw new Error("El nombre de la receta es requerido.");
    if (draftIngredients.length === 0) throw new Error("La receta debe tener al menos un ingrediente.");
    return name;
  }


  function handleSaveRecipeFromModal() {
  setRecipeModalErr(null);
  setLocalErr(null);

  try {
    const ingredients = draftIngredients.map((x) => ({
      ingredientId: x.ingredientId,
    }));

    if (recipeModalMode === "edit") {
      const existing = recipesById.get(editingRecipeId);
      if (!existing) throw new Error("No se encontró la receta a editar.");

      const updated = buildRecipe({
        id: existing.id,
        createdAt: existing.createdAt,
        name: draftName,
        ingredients,
      });

      safeRun?.(() => updateRecipe(updated));
      refreshSavedRecipes();
      setSelectedRecipeId(updated.id);
    } else {
      const created = buildRecipe({
        name: draftName,
        ingredients,
      });

      safeRun?.(() => saveRecipe(created));
      refreshSavedRecipes();
      setSelectedRecipeId(created.id);
    }

    setIsRecipeModalOpen(false);
  } catch (e) {
    setRecipeModalErr(e?.message || "No se pudo guardar la receta.");
  }
}


  function handleDeleteLibraryRecipe(recipeId) {
    setLocalErr(null);

    // guardrail: avoid deleting recipes used in any meal options
    const usedCount = meals.reduce((acc, m) => {
      const opts = safeArray(m.recipes);
      return acc + opts.filter((o) => o.recipeId === recipeId).length;
    }, 0);

    if (usedCount > 0) {
      setLocalErr(
        `No puedes eliminar esta receta porque está asignada ${usedCount} vez/veces en comidas. Elimínala de las comidas primero.`
      );
      return;
    }

    safeRun?.(() => deleteRecipe(recipeId));
    refreshSavedRecipes();

    if (selectedRecipeId === recipeId) setSelectedRecipeId(null);
  }

  /* =========================
     PREVIEW: portions from meal objective
     rule: targetEq(group) => multiplier for that ingredient base portion
     ========================= */

  const preview = useMemo(() => {
    if (!selectedMeal || !selectedRecipeId) return null;

    const recipe = recipesById.get(selectedRecipeId);
    if (!recipe) return null;

    const target = selectedMeal.targetEquivalents || {};
    const lines = [];
    const usedGroups = new Set();

    safeArray(recipe.ingredients).forEach((x) => {
      const ing = ingredientCatalog.getById(x.ingredientId);
      if (!ing) return;

      const group = ing.group || "other";
      usedGroups.add(group);

      const eqTarget = Number(target?.[group]) || 0;
      const basePortion = Number(ing.portion) || 0;
      const unit = String(ing.unit || "").trim();

      const amount = basePortion * eqTarget;

      lines.push({
        ingredientId: ing.id,
        ingredient: ing.ingredient,
        group,
        eqTarget,
        basePortion,
        unit,
        amount,
      });
    });

    const missingGroups = Object.keys(target || {}).filter((g) => {
      const v = Number(target[g]) || 0;
      if (v <= 0) return false;
      return !usedGroups.has(g);
    });

    return { recipe, lines, missingGroups };
  }, [selectedMeal, selectedRecipeId, recipesById, ingredientCatalog]);

  /* =========================
     render
     ========================= */

  return (
    <Card>
      <SectionTitle title="Recetas" subtitle="Asigna 4 opciones de receta por comida (flujo guiado)" />

      {/* ---------- Header progress ---------- */}
      <div className="mt-4 rounded-2xl border border-gray-200 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-900">Progreso general</div>
            <div className="mt-1 text-xs text-gray-600">
              {completedMealsCount}/{meals.length} comidas completas (cada una con {REQUIRED_OPTIONS_PER_MEAL} opciones).
            </div>
          </div>
          <div className="w-full sm:w-64">
            <ProgressBar value={completedMealsCount} max={Math.max(1, meals.length)} />
          </div>
        </div>

        {allMealsComplete ? (
          <div className="mt-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
            Listo: todas las comidas tienen {REQUIRED_OPTIONS_PER_MEAL} opciones.
          </div>
        ) : null}
      </div>

      {/* ---------- Meal selection ---------- */}
      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <div className="rounded-2xl border border-gray-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-gray-900">Paso 1 · Selecciona una comida</div>
                <div className="mt-1 text-xs text-gray-600">
                  Completa una comida antes de pasar a la siguiente.
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {meals.map((m) => {
                const count = safeArray(m.recipes).length;
                const done = count >= REQUIRED_OPTIONS_PER_MEAL;

                return (
                  <div key={m.mealId} className="rounded-2xl border border-gray-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-gray-900">
                          {m.mealName}
                        </div>
                        <div className="mt-1 text-xs text-gray-600">
                          {count}/{REQUIRED_OPTIONS_PER_MEAL} opciones {done ? "· ✅" : ""}
                        </div>
                      </div>
                      <div className="w-24">
                        <ProgressBar value={count} max={REQUIRED_OPTIONS_PER_MEAL} />
                      </div>
                    </div>

                    <div className="mt-3">
                      <Button
                        variant={selectedMealId === m.mealId ? "secondary" : "primary"}
                        onClick={() => handleSelectMeal(m.mealId)}
                      >
                        {selectedMealId === m.mealId ? "Seleccionada" : "Seleccionar"}
                      </Button>
                    </div>
                  </div>
                );
              })}

            </div>
          </div>

          {/* ---------- Import/Export ---------- */}
          <div className="mt-4 rounded-2xl border border-gray-200 p-4">
            <div className="text-sm font-semibold text-gray-900">Recetas · Import/Export</div>
            <div className="mt-1 text-xs text-gray-600">
              Importa recetas desde JSON o exporta tu biblioteca.
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFileChange}
            />

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" onClick={triggerImport}>
                Importar JSON
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                Exportar JSON
              </Button>
            </div>
          </div>
        </div>

        {/* ---------- Right panel: guided flow ---------- */}
        <div className="xl:col-span-2">
          {!selectedMeal ? (
            <div className="rounded-2xl border border-gray-200 p-6 text-sm text-gray-600">
              Selecciona una comida para comenzar.
            </div>
          ) : flowMode === "FINAL_OVERVIEW" ? (
            <FinalOverviewCard meals={meals} recipesById={recipesById} ingredientCatalog={ingredientCatalog} />
          ) : flowMode === "MEAL_HOME" ? (
            <MealHome
              meal={selectedMeal}
              recipesById={recipesById}
              ingredientCatalog={ingredientCatalog}
              onAddOption={startAddOption}
              onRemoveOption={(optionId) => removeOptionFromMeal({ meal: selectedMeal, optionId })}
              onReplaceOption={startReplaceOption}
            />
          ) : (
            <AddOptionFlow
              meal={selectedMeal}
              savedRecipes={safeArray(savedRecipes)}
              recipesById={recipesById}
              selectedRecipeId={selectedRecipeId}
              setSelectedRecipeId={setSelectedRecipeId}
              addStep={addStep}
              onBack={() => {
                if (addStep === "PREVIEW") setAddStep("PICK_RECIPE");
                else {
                  setFlowMode("MEAL_HOME");
                  resetAddFlow();
                }
              }}
              onContinue={continueToPreview}
              onFinish={finishAddOrReplace}
              onCreateRecipe={openCreateRecipeModal}
              onEditRecipe={openEditRecipeModal}
              onDeleteRecipe={handleDeleteLibraryRecipe}
              editingOptionId={editingOptionId}
              preview={preview}
              mealRecipes={safeArray(selectedMeal.recipes)}
              ingredientCatalog={ingredientCatalog}
            />
          )}

          {/* ---------- errors ---------- */}
          {localErr ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {localErr}
            </div>
          ) : null}

          {error ? (
            <div className="mt-4">
              <InlineError error={error} />
            </div>
          ) : null}
        </div>
      </div>

      {/* ---------- Recipe modal ---------- */}
      {isRecipeModalOpen ? (
        <ModalShell
          title={recipeModalMode === "edit" ? "Editar receta" : "Crear receta"}
          onClose={closeRecipeModal}
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* left: ingredient picker */}
            <div className="rounded-2xl border border-gray-200 p-4">
              <div className="text-sm font-semibold text-gray-900">Ingredientes disponibles</div>
              <div className="mt-1 text-xs text-gray-600">
                Regla: máximo 1 ingrediente por categoría (grupo).
              </div>

              <div className="mt-4 space-y-4">
                {Object.keys(ingredientsGrouped).length === 0 ? (
                  <div className="text-sm text-gray-600">No hay ingredientes disponibles.</div>
                ) : null}

                {Object.entries(ingredientsGrouped).map(([groupKey, items]) => (
                  <div key={groupKey} className="rounded-2xl bg-gray-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold text-gray-900">{prettyGroupName(groupKey)}</div>
                      <Chip>{items.length} items</Chip>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {items.map((ing) => {
                        const selected = draftHasIngredient(ing.id);
                        const groupTaken = !selected && draftHasGroup(ing.group);

                        return (
                          <div
                            key={ing.id}
                            className={[
                              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2",
                              selected ? "border-gray-900 bg-white" : "border-gray-200 bg-white",
                            ].join(" ")}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-gray-900">{ing.ingredient}</div>
                              <div className="mt-1 text-[11px] text-gray-600">
                                {round2(ing.portion)} {ing.unit}
                              </div>
                            </div>

                            <button
                              type="button"
                              className={[
                                "rounded-lg px-2 py-1 text-xs",
                                selected
                                  ? "text-gray-500"
                                  : groupTaken
                                  ? "cursor-not-allowed text-gray-300"
                                  : "text-gray-700 hover:bg-gray-100",
                              ].join(" ")}
                              onClick={() => addIngredientToDraft(ing.id)}
                              disabled={selected || groupTaken}
                              title={groupTaken ? "Ya elegiste un ingrediente de este grupo" : ""}
                            >
                              {selected ? "Seleccionado" : "Agregar"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* right: recipe draft */}
            <div className="rounded-2xl border border-gray-200 p-4">
              <div className="text-sm font-semibold text-gray-900">Receta</div>

              <div className="mt-4">
                <label className="text-xs font-medium text-gray-700">Nombre</label>
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
                  placeholder="Ej. Bowl de pollo con arroz"
                />
              </div>

              <div className="mt-4">
                <div className="text-xs font-medium text-gray-700">Ingredientes seleccionados</div>

                <div className="mt-2 space-y-2">
                  {draftIngredients.length === 0 ? (
                    <div className="text-sm text-gray-600">Aún no agregas ingredientes.</div>
                  ) : (
                    draftIngredients.map((x) => {
                      const ing = ingredientCatalog.getById(x.ingredientId);
                      if (!ing) return null;

                      return (
                        <div key={x.ingredientId} className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-3">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-gray-900">{ing.ingredient}</div>
                            <div className="mt-1 text-[11px] text-gray-600">
                              {prettyGroupName(ing.group)} · {round2(ing.portion)} {ing.unit}
                            </div>
                          </div>

                          <button
                            type="button"
                            className="rounded-lg px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                            onClick={() => removeIngredientFromDraft(x.ingredientId)}
                          >
                            Quitar
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {recipeModalErr ? (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {recipeModalErr}
                </div>
              ) : null}

              <div className="mt-5 flex gap-2">
                <Button onClick={handleSaveRecipeFromModal}>Guardar receta</Button>
                <Button variant="secondary" onClick={closeRecipeModal}>
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </ModalShell>
      ) : null}
    </Card>
  );
}






