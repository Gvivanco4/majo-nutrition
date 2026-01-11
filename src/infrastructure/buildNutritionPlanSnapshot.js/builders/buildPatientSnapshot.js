import { GENDER_LABEL } from "../constants/labels.js";

export function buildPatientSnapshot(patient) {
  return {
    age: patient.age,
    heightMeters: patient.heightMeters,
    weightKg: patient.weightKg,
    gender: patient.gender,
    genderLabel: GENDER_LABEL[patient.gender] ?? patient.gender,
  };
}
