import { buildPatientSnapshot } from "./builders/buildPatientSnapshot.js";
import { buildEnergySnapshot } from "./builders/buildEnergySnapshot.js";
import { buildPlanSnapshot } from "./builders/buildPlanSnapshot.js";
import { buildMacrosSnapshot } from "./builders/buildMacrosSnapshot.js";
import { buildEquivalentsSnapshot } from "./builders/buildEquivalentsSnapshot.js";
import { buildMealsSnapshot } from "./builders/buildMealsSnapshot.js";

export function buildNutritionPlanSnapshot(
  state,
  { recipesById, ingredientCatalog }
) {
  if (!state) {
    throw new Error("Nutrition state is required");
  }

  if (!recipesById || !ingredientCatalog) {
    throw new Error("recipesById and ingredientCatalog are required");
  }

  return {
    patient: buildPatientSnapshot(state.patient),
    energy: buildEnergySnapshot(state.energy),
    plan: buildPlanSnapshot(state.plan),
    macros: buildMacrosSnapshot(state.macros),
    equivalents: buildEquivalentsSnapshot(state.equivalents),

    meals: buildMealsSnapshot(state.mealDistribution, {
      recipesById,
      ingredientCatalog,
    }),
  };
}

