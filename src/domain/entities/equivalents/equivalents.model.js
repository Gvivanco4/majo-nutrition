import { EQUIVALENT_PROFILES } from "./equivalents.constants";
import { initializeEquivalents } from "./equivalents.initializer";
import {
  validateEquivalentsInput,
  validateEquivalentsAgainstPlan,
} from "./equivalents.validation";

/**
 * Aggregate root del dominio de equivalentes
 */
export function createEquivalents({
  totalEquivalents,
  planCalories,
  macros,
  mode = "draft", // 👈 clave
}) {
  // 1️⃣ Defaults controlados
  const initialized = initializeEquivalents(
    totalEquivalents ?? {}
  );

  // 2️⃣ Validación estructural
  const normalized = validateEquivalentsInput(
    initialized
  );

  // 3️⃣ Cálculo
  const impact = calculateEquivalentImpact(
    normalized
  );

  // // 4️⃣ Validación clínica SOLO si UX lo pide
  // if (mode === "final") {
  //   validateEquivalentsAgainstPlan({
  //     totalEquivalents: normalized,
  //     planCalories,
  //     macros,
  //     impact,
  //   });
  // }

  return {
    totalEquivalents: normalized,
    impact,
  };
}


/* ===============================
   IMPLEMENTACIÓN INTERNA
   NO EXPORTAR
================================ */

/**
 * Traduce equivalentes → kcal reales
 * Función privada del model
 */
function calculateEquivalentImpact(totalEquivalents) {
  let totalKcal = 0;

  const macroKcal = {
    carbs: 0,
    protein: 0,
    fat: 0,
  };

  for (const [group, qty] of Object.entries(
    totalEquivalents
  )) {
    const profile = EQUIVALENT_PROFILES[group];

    if (!profile) {
      throw new Error(
        `Perfil de equivalente no definido para "${group}"`
      );
    }

    const q = Number(qty);
    if (!Number.isFinite(q)) {
      throw new Error(
        `Cantidad inválida para "${group}"`
      );
    }

    const kcal = profile.kcal * q;
    totalKcal += kcal;

    // macros como proporciones (0–1)
    macroKcal.carbs += kcal * profile.macros.carbs;
    macroKcal.protein += kcal * profile.macros.protein;
    macroKcal.fat += kcal * profile.macros.fat;
  }

  return {
    totalKcal,
    macroKcal,
  };
}
