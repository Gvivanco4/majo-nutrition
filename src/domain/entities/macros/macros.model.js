import {
  ACTIVITY_CARB_G_PER_KG,
  PROTEIN_G_PER_KG,
} from "./macros.constants";
import {
  validateMacroContext,
  validateCustomPercents,
} from "./macros.valdition";

/**
 * activityType:
 * - recreational
 * - strength
 * - team
 * - endurance
 *
 * percentages (opcional):
 * - carbsPct
 * - proteinPct
 *
 * fatPct siempre se deriva automáticamente
 */
export function calculateMacros({
  calories,
  weightKg,
  activityType,
  percentages,
}) {
  validateMacroContext({ calories, weightKg });

  const reference = calculateReferenceMacros({
    calories,
    weightKg,
    activityType,
  });

  const useSuggested = !percentages;

  const finalPercents = useSuggested
    ? reference.suggestedPercents
    : calculateCustomPercents(percentages);

  const finalMacros = calculateFinalMacros({
    calories,
    weightKg,
    percents: finalPercents,
  });

  return {
    calories,
    activityType,
    usedSuggestedMacros: useSuggested,
    reference,
    final: finalMacros,
  };
}

/* ---------- Referencias ---------- */

function calculateReferenceMacros({ calories, weightKg, activityType }) {
  const carbGPerKg = ACTIVITY_CARB_G_PER_KG[activityType];
  const proteinGPerKg = PROTEIN_G_PER_KG;

  if (!carbGPerKg) {
    throw new Error("Tipo de actividad inválido para macros");
  }

  const carbGrams = carbGPerKg * weightKg;
  const proteinGrams = proteinGPerKg * weightKg;

  const carbKcal = carbGrams * 4;
  const proteinKcal = proteinGrams * 4;

  const fatKcal = calories - carbKcal - proteinKcal;
  const fatGrams = fatKcal > 0 ? fatKcal / 9 : 0;

  const carbsPct = roundPct((carbKcal / calories) * 100);
  const proteinPct = roundPct((proteinKcal / calories) * 100);
  const fatPct = roundPct(100 - carbsPct - proteinPct);



  return {
    carbs: {
      gramsPerKg: carbGPerKg,
      grams: round(carbGrams),
    },
    protein: {
      gramsPerKg: proteinGPerKg,
      grams: round(proteinGrams),
    },
    fat: {
      grams: round(fatGrams),
    },
    suggestedPercents: {
      carbsPct,
      proteinPct,
      fatPct,
    },
  };
}

/* ---------- Custom % ---------- */

function calculateCustomPercents({ carbsPct, proteinPct, fatPct }) {
  validateCustomPercents({ carbsPct, proteinPct });

  const resolvedFatPct =
    fatPct != null
      ? fatPct
      : roundPct(100 - carbsPct - proteinPct);

  return {
    carbsPct,
    proteinPct,
    fatPct: resolvedFatPct,
  };
}

/* ---------- Cálculo final ---------- */

function calculateFinalMacros({ calories, weightKg, percents }) {
  const { carbsPct, proteinPct, fatPct } = percents;

  const carbsKcal = (calories * carbsPct) / 100;
  const proteinKcal = (calories * proteinPct) / 100;
  const fatKcal = (calories * fatPct) / 100;

  const carbsGrams = carbsKcal / 4;
  const proteinGrams = proteinKcal / 4;
  const fatGrams = fatKcal / 9;

  return {
    carbs: {
      percent: carbsPct,
      kcal: round(carbsKcal),
      grams: round(carbsGrams),
      gramsPerKg: round2(carbsGrams / weightKg),
    },
    protein: {
      percent: proteinPct,
      kcal: round(proteinKcal),
      grams: round(proteinGrams),
      gramsPerKg: round2(proteinGrams / weightKg),
    },
    fat: {
      percent: fatPct,
      kcal: round(fatKcal),
      grams: round(fatGrams),
      gramsPerKg: round2(fatGrams / weightKg),
    },
  };
}

/* ---------- Utils ---------- */

function round(value) {
  return Math.round(value);
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function roundPct(value) {
  return Math.round(value);
}
