import {
  normalizeEquivalents,
  normalizeEquivalentsForExport,
  summarizeEquivalents,
} from "../utils/equivalents";

import { resolveMealRecipes } from "../resolvers/resolveMealRecipes";
import { EMPTY_MEAL } from "../constants/labels";

function normalizeMeals(meals, size = 5) {
  const out = [...meals];

  while (out.length < size) {
    out.push(structuredClone(EMPTY_MEAL));
  }

  return out.slice(0, size);
}

const EMPTY_RECIPE = {
  name: "",
  ingredients: [],
};

function normalizeRecipes(recipes = [], size = 4) {
  const out = Array.isArray(recipes) ? [...recipes] : [];

  while (out.length < size) {
    out.push({ ...EMPTY_RECIPE });
  }

  return out.slice(0, size);
}

function safeRecipes(recipes = []) {
  return recipes.map((r) => ({
    name: r?.name ?? "",
    ingredients: Array.isArray(r?.ingredients)
      ? r.ingredients.map((i) => ({
          name: i?.name ?? "",
          amount: i?.amount ?? "",
          unit: i?.unit ?? "",
        }))
      : [],
  }));
}

export function buildMealsSnapshot(
  mealDistribution,
  { recipesById, ingredientCatalog }
) {
  if (!mealDistribution?.meals) return normalizeMeals([]);

  const mappedMeals = mealDistribution.meals.map(meal => ({
    mealId: meal.mealId,
    mealName: meal.mealName,

    targetEquivalents: normalizeEquivalentsForExport(
      meal.targetEquivalents
    ),
    targetSummary: summarizeEquivalents(meal.targetEquivalents),

    recipeOptions: (meal.recipes ?? []).map(option => ({
      optionId: option.optionId,
      recipeId: option.recipeId,
      finalEquivalents: normalizeEquivalents(option.finalEquivalents),
      finalSummary: summarizeEquivalents(option.finalEquivalents),
    })),

    resolvedRecipes: normalizeRecipes(
      safeRecipes(
        resolveMealRecipes({
          meal,
          recipesById,
          ingredientCatalog,
        })
      ),
      4
    ),
  }));

  // 🔥 AQUÍ está la clave
  return normalizeMeals(mappedMeals, 5);
}
