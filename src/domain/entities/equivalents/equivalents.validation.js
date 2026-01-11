const TOLERANCE_PCT = 0.1; // ±10%

/**
 * Valida y normaliza equivalentes
 * - undefined / "" → 0
 * - no negativos
 * - solo números finitos
 * 
 * 
 */
export function validateEquivalentsInput(totalEquivalents) {
  if (!totalEquivalents || typeof totalEquivalents !== "object") {
    throw domainError(
      "EQUIVALENTS_INVALID_INPUT",
      "totalEquivalents inválido"
    );
  }

  const normalized = {};
  const fieldErrors = {};

  for (const [group, value] of Object.entries(totalEquivalents)) {
    if (value === "" || value === undefined || value === null) {
      normalized[group] = 0;
      continue;
    }

    const qty = Number(value);

    if (!Number.isFinite(qty)) {
      fieldErrors[group] = "Debe ser un número válido";
      continue;
    }

    if (qty < 0) {
      fieldErrors[group] = "No puede ser negativo";
      continue;
    }

    normalized[group] = qty;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw domainError(
      "EQUIVALENTS_FIELD_ERRORS",
      "Errores en equivalentes",
      { fieldErrors }
    );
  }

  return normalized;
}

/**
 * Valida equivalentes contra plan (kcal + macros)
 * 🔒 BLOQUEANTE
 */
export function validateEquivalentsAgainstPlan({
  totalEquivalents,
  planCalories,
  macros,
  impact,
}) {
  const errors = [];

  /* ---------- Guard rails básicos ---------- */
  if (!planCalories || planCalories <= 0) {
    throw domainError(
      "PLAN_INVALID",
      "Las calorías del plan no son válidas"
    );
  }

  if (!macros?.carbs || !macros?.protein || !macros?.fat) {
    throw domainError(
      "MACROS_INVALID",
      "Macros inválidos o incompletos"
    );
  }

  /* ---------- kcal totales ---------- */
  const kcalDiffPct =
    Math.abs(impact.totalKcal - planCalories) /
    planCalories;

  if (kcalDiffPct > TOLERANCE_PCT) {
    errors.push({
      type: "kcal",
      message: "Las calorías no coinciden con el plan",
      actual: Math.round(impact.totalKcal),
      target: planCalories,
      diffPct: Number((kcalDiffPct * 100).toFixed(1)),
    });
  }

  /* ---------- macros ---------- */
  const targetMacroKcal = {
    carbs: macros.carbs.kcal,
    protein: macros.protein.kcal,
    fat: macros.fat.kcal,
  };

  ["carbs", "protein", "fat"].forEach((macro) => {
    const target = targetMacroKcal[macro];
    const actual = impact.macroKcal[macro];

    // si el plan no define ese macro, no se valida
    if (!target || target <= 0) return;

    const diffPct =
      Math.abs(actual - target) / target;

    if (diffPct > TOLERANCE_PCT) {
      errors.push({
        type: "macro",
        macro,
        message: `El aporte de ${macro} no coincide con el objetivo`,
        actual: Math.round(actual),
        target: Math.round(target),
        diffPct: Number((diffPct * 100).toFixed(1)),
      });
    }
  });

  /* ---------- resultado ---------- */
  if (errors.length > 0) {
    throw domainError(
      "EQUIVALENTS_OUT_OF_RANGE",
      "Los equivalentes no son compatibles con el plan",
      { errors }
    );
  }
}

/* ---------- helper ---------- */

function domainError(code, message, details) {
  const err = new Error(message);
  err.code = code;
  if (details) err.details = details;
  return err;
}