export function validatePlanInput({ calories }) {
  if (!Number.isFinite(calories)) {
    throw new Error("Las calorías del plan deben ser un número válido");
  }

  if (calories < 800) {
    throw new Error(
      "Las calorías del plan no pueden ser menores a 800 kcal"
    );
  }

  if (calories > 6000) {
    throw new Error(
      "Las calorías del plan no pueden ser mayores a 6000 kcal"
    );
  }
}
