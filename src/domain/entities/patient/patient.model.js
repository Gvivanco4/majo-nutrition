import { normalizePatientInput } from "./patient.normalizer";
import { validatePatient } from "./patient.validation";

export function createPatient(rawInput) {
  const normalized = normalizePatientInput(rawInput);

  validatePatient(normalized);

  return {
    age: normalized.age,
    heightMeters: normalized.heightMeters,
    weightKg: normalized.weightKg,
    gender: normalized.gender,
  };
}
