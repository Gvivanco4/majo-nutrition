import { validatePlanInput } from "./plan.validation";

/**
 * calories:
 * - decisión clínica final
 */
export function createPlan({ calories }) {
  validatePlanInput({ calories });

  return {
    calories,
  };
}
