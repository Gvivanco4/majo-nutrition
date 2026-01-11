export function buildRecipe({ id, name, ingredients, createdAt }) {
  // validateRecipeInput({ name, ingredients });

  const trimmed = String(name).trim();

  return {
    id: id ?? crypto.randomUUID(),
    name: trimmed,
    ingredients: ingredients.map((i) => ({
      ingredientId: i.ingredientId,
    })),
    createdAt: createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}