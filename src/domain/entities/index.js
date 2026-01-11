// Entities (public API)
export { createPatient } from "./patient";

export {
  calculateGEB,
  // (opcional si lo tienes expuesto) getEnergyFormulaForPatient,
} from "./energyFormulas";

export { calculateGET } from "./activityGET";

export { createPlan } from "./plan";

export { calculateMacros } from "./macros";

export { createEquivalents } from "./equivalents";

export {
  createMealDistribution,
} from "./mealDistribution";

export {
  updateMealRecipeOption,
  removeMealRecipeOption
} from "./updateRecipeOption/MealRecipeOptions"

export { createIngredientCatalog } from "./ingredientCatalog";

export { buildRecipe } from "./recipeBuilder";

export { assignRecipeToMeal } from "./mealRecipeAssignment";

export { createMealPlan } from "./mealPlan";
