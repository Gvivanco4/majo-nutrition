import { ACTIVITY_FACTORS } from "./activity.constants";
import { validateActivityInput } from "./activity.validation";

/**
 * activityLevel:
 * - "sedentary"
 * - "light"
 * - "moderate"
 * - "intense"
 */
export function calculateGET({ geb, activityLevel, patient }) {
  validateActivityInput({
    geb,
    activityLevel,
    gender: patient.gender,
  });

  const factor =
    ACTIVITY_FACTORS[activityLevel][patient.gender];

  const get = geb * factor;

  return {
    activityLevel,
    factor,
    get: round(get),
  };
}

function round(value) {
  return Math.round(value);
}
