/* ---------- helpers ---------- */

function isObject(value) {
  return value !== null && typeof value === "object";
}

function sum(values) {
  return values.reduce((acc, v) => acc + (Number(v) || 0), 0);
}

/* ---------- validations ---------- */

/**
 * Valida estructura básica de comidas
 */
export function validateMealsInput(meals) {
  if (!Array.isArray(meals)) {
    throw new Error("Las comidas deben ser un arreglo.");
  }

  if (meals.length === 0) {
    throw new Error("Debe existir al menos una comida.");
  }

  meals.forEach((meal, index) => {
    if (!meal.mealId) {
      throw new Error(
        `La comida en posición ${index + 1} no tiene mealId.`
      );
    }

    if (!meal.mealName || meal.mealName.trim() === "") {
      throw new Error(
        `La comida en posición ${index + 1} no tiene nombre.`
      );
    }

    if (
      meal.finalEquivalents !== undefined &&
      !isObject(meal.finalEquivalents)
    ) {
      throw new Error(
        `Los equivalentes de "${meal.mealName}" deben ser un objeto.`
      );
    }
  });
}

/**
 * Valida que la suma de equivalentes por grupo
 * coincida EXACTAMENTE con los totales del plan
 */
export function validateTargetTotals({
  totalEquivalents,
  meals,
}) {
  if (!isObject(totalEquivalents)) {
    throw new Error(
      "Los equivalentes totales del plan no están definidos."
    );
  }

  const errors = [];

  Object.keys(totalEquivalents).forEach((group) => {
    const expected = Number(totalEquivalents[group]) || 0;

    const consumed = sum(
      meals.map(
        (meal) =>
          meal.finalEquivalents?.[group] ?? 0
      )
    );

    if (consumed !== expected) {
      errors.push({
        group,
        expected,
        consumed,
        diff: consumed - expected,
      });
    }
  });

  if (errors.length > 0) {
    const message = errors
      .map(
        (e) =>
          `Grupo "${e.group}": esperado ${e.expected}, asignado ${e.consumed}`
      )
      .join(" | ");

    const error = new Error(
      `La distribución de equivalentes no es válida. ${message}`
    );

    // Útil para UI avanzada
    error.details = errors;

    throw error;
  }
}
