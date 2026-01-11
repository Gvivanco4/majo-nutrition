export function validateRecipeInput({ name, ingredients }) {
  if (!name || name.trim() === "") {
    throw new Error("La receta debe tener un nombre");
  }

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    throw new Error("La receta debe tener al menos un ingrediente");
  }

  ingredients.forEach((i) => {
    if (!Number.isFinite(i.ingredientId)) {
      throw new Error("Ingrediente inválido");
    }
  });
}
