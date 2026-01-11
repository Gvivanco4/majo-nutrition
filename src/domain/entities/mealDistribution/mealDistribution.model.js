
export function createMealDistribution({
  totalEquivalents,
  meals,
}) {
  // validateMealsInput(meals);

  const mealSlots = meals.map((meal) => ({
    /* ---------- identidad ---------- */
    mealId: meal.mealId,
    mealName: meal.mealName,

    /* ---------- objetivo ---------- */
    targetEquivalents: meal.targetEquivalents ?? {},

    /* ---------- estado dinámico ---------- */
    recipes: Array.isArray(meal.recipes)
      ? meal.recipes
      : [],
  }));

  return {
    totalEquivalents,
    meals: mealSlots,
  };
}
