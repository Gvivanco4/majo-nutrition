/**
 * Valida estructura base del mealPlan
 */
export function validateMealPlanInput(meals) {
  if (!Array.isArray(meals) || meals.length === 0) {
    throw new Error("El plan debe contener al menos una comida");
  }

  meals.forEach((meal, index) => {
    if (!meal.mealId) {
      throw new Error(`mealId faltante en la comida #${index + 1}`);
    }

    if (!meal.mealName) {
      throw new Error(`mealName faltante en la comida "${meal.mealId}"`);
    }

    if (!meal.recipe) {
      throw new Error(`La comida "${meal.mealName}" no tiene receta asignada`);
    }

    if (!meal.finalEquivalents) {
      throw new Error(
        `finalEquivalents faltante en la comida "${meal.mealName}"`
      );
    }

    if (!meal.targetEquivalents) {
      throw new Error(
        `targetEquivalents faltante en la comida "${meal.mealName}"`
      );
    }
  });
}

/**
 * Valida que los equivalentes finales
 * no excedan los objetivos por comida
 */
export function validateMealsAgainstTargets(meals) {
  meals.forEach((meal) => {
    const target = meal.targetEquivalents;
    const finalEq = meal.finalEquivalents;

    Object.keys(target).forEach((group) => {
      const targetValue = Number(target[group]);
      const finalValue = Number(finalEq[group]);

      if (!Number.isFinite(finalValue)) {
        throw new Error(
          `Equivalente inválido en "${meal.mealName}" para "${group}"`
        );
      }

      if (finalValue < 0) {
        throw new Error(
          `Equivalente negativo en "${meal.mealName}" para "${group}"`
        );
      }

      if (finalValue > targetValue) {
        throw new Error(
          `La comida "${meal.mealName}" excede el objetivo en "${group}" (${finalValue} > ${targetValue})`
        );
      }
    });
  });
}
