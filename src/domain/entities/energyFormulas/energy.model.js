import { validatePatientForEnergy } from "./energy.validation";
import {
  mifflinStJeor,
  harrisBenedict,
  faoWho,
} from "./energy.formulas";

/**
 * objective: "general" | "muscle"
 * formulaOverride (opcional): "mifflin" | "harris" | "fao"
 */
export function calculateGEB({ patient, objective, formulaOverride }) {
  validatePatientForEnergy(patient);
  validateObjective(objective);
  validateFormulaOverride(formulaOverride);

  const method = resolveEnergyMethod({
    patient,
    objective,
    formulaOverride,
  });

  const geb = calculateByMethod(patient, method);

  return {
    method,
    geb: round(geb),
    overridden: Boolean(formulaOverride),
  };
}

/* ---------- Resolución de método ---------- */

function resolveEnergyMethod({ patient, objective, formulaOverride }) {
  // 1️⃣ Override explícito (prioridad máxima)
  if (formulaOverride) {
    return formulaOverride;
  }

  // 2️⃣ Regla clínica automática
  if (patient.age < 18) {
    return "fao";
  }

  if (objective === "muscle") {
    return "harris";
  }

  return "mifflin";
}

/* ---------- Cálculo ---------- */

function calculateByMethod(patient, method) {
  switch (method) {
    case "mifflin":
      return mifflinStJeor(patient);

    case "harris":
      return harrisBenedict(patient);

    case "fao":
      return faoWho(patient);

    default:
      throw new Error("Método energético no soportado");
  }
}

/* ---------- Validaciones ---------- */

function validateObjective(objective) {
  if (objective !== "general" && objective !== "muscle") {
    throw new Error("Objetivo inválido: debe ser 'general' o 'muscle'");
  }
}

function validateFormulaOverride(value) {
  if (
    value !== undefined &&
    value !== "mifflin" &&
    value !== "harris" &&
    value !== "fao"
  ) {
    throw new Error("Override de fórmula inválido");
  }
}

function round(value) {
  return Math.round(value);
}
