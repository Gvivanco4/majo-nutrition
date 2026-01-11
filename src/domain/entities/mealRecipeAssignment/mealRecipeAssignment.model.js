import { validateAssignmentInput } from "./mealRecipeAssignment.validation";

export function assignRecipeToMeal({ meal, recipeId }) {
  // validateAssignmentInput({ meal, recipeId });

  if ((meal.recipes?.length ?? 0) >= 4) {
    throw new Error(
      `La comida "${meal.mealName}" ya tiene 4 recetas asignadas`
    );
  }

  const option = {
    optionId: crypto.randomUUID(),
    recipeId,
    finalEquivalents: {}, // 👈 aquí se editará después
  };

  return {
    ...meal,
    recipes: [...(meal.recipes ?? []), option],
  };
}
