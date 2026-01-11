export function validatePatientForEnergy(patient) {
  if (!patient) {
    throw new Error("Patient es requerido para el cálculo energético");
  }

  const { age, heightMeters, weightKg, gender } = patient;

  if (
    !Number.isFinite(age) ||
    !Number.isFinite(heightMeters) ||
    !Number.isFinite(weightKg)
  ) {
    throw new Error("Patient contiene valores inválidos para cálculo energético");
  }

  if (gender !== "male" && gender !== "female") {
    throw new Error("Género inválido para cálculo energético");
  }
}
