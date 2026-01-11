export function resolveMealRecipes({
  meal,
  recipesById,
  ingredientCatalog,
}) {
  const target = meal.targetEquivalents || {};

  return (meal.recipes || []).map(option => {
    const recipe = recipesById.get(option.recipeId);

    if (!recipe) {
      return {
        optionId: option.optionId,
        recipeId: option.recipeId,
        name: "Receta no encontrada",
        ingredients: [],
      };
    }

    const ingredients = recipe.ingredients
      .map(({ ingredientId }) => {
        const ing = ingredientCatalog.getById(ingredientId);
        if (!ing) return null;

        const group = ing.group;
        const eqTarget = Number(target[group]) || 0;
        const basePortion = Number(ing.portion) || 0;

        return {
          ingredientId: ing.id,
          name: ing.ingredient,
          group,
          unit: ing.unit,
          basePortion,
          eqTarget,
          amount: basePortion * eqTarget,
        };
      })
      .filter(Boolean);

    return {
      optionId: option.optionId,
      recipeId: recipe.id,
      name: recipe.name,
      ingredients,
    };
  });
}
