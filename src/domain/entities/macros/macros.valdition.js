export function validateMacroContext({ calories, weightKg }) {
  if (!Number.isFinite(calories) || calories <= 0) {
    throw new Error("Las calorías del plan deben ser mayores a 0");
  }

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new Error("El peso del paciente debe ser mayor a 0");
  }
}

export function validateCustomPercents({ carbsPct, proteinPct }) {
  if (!Number.isFinite(carbsPct) || carbsPct < 0 || carbsPct > 100) {
    throw new Error("El porcentaje de carbohidratos debe estar entre 0 y 100");
  }

  if (!Number.isFinite(proteinPct) || proteinPct < 0 || proteinPct > 100) {
    throw new Error("El porcentaje de proteína debe estar entre 0 y 100");
  }

  if (carbsPct + proteinPct > 100) {
    throw new Error(
      "La suma de carbohidratos y proteína no puede exceder el 100%"
    );
  }
}
