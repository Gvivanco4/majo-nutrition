import { ACTIVITY_FACTORS } from "./activity.constants";

export function validateActivityInput({ geb, activityLevel, gender }) {
  if (!Number.isFinite(geb) || geb <= 0) {
    throw new Error("GEB inválido para cálculo de GET");
  }

  if (!ACTIVITY_FACTORS[activityLevel]) {
    throw new Error("Nivel de actividad física inválido");
  }

  if (gender !== "male" && gender !== "female") {
    throw new Error("Género inválido para cálculo de actividad física");
  }
}
