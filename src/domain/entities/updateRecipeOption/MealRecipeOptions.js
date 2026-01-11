export function updateMealRecipeOption({
  meal,
  optionId,
  overrides,
}) {
  const recipes = meal.recipes.map((opt) =>
    opt.optionId === optionId
      ? {
          ...opt,
          overrides: {
            ...opt.overrides,
            ...overrides,
          },
        }
      : opt
  );

  return {
    ...meal,
    recipes,
  };
}

export function removeMealRecipeOption({
  meal,
  optionId,
}) {
  return {
    ...meal,
    recipes: meal.recipes.filter(
      (r) => r.optionId !== optionId
    ),
  };
}


