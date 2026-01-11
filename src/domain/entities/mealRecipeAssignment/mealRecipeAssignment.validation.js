export function validateAssignmentInput({
  meal,
  recipe,
}) {
  if (!meal || !meal.mealId) {
    throw new Error("Meal inválido para asignar receta");
  }

  if (!recipe || !recipe.name) {
    throw new Error("Recipe inválida");
  }
}

export function validateFinalEquivalents({
  targetEquivalents,
  finalEquivalents,
}) {
  Object.entries(finalEquivalents).forEach(
    ([group, value]) => {
      if (!Number.isFinite(value) || value < 0) {
        throw new Error(
          `Equivalente inválido para ${group}`
        );
      }

      const target = targetEquivalents[group] || 0;

      if (value > target) {
        throw new Error(
          `Los equivalentes de ${group} exceden el objetivo de la comida`
        );
      }
    }
  );
}
