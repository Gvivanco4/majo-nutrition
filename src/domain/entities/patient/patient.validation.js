export function validatePatient(patient) {
  validateAge(patient.age);
  validateHeight(patient.heightMeters);
  validateWeight(patient.weightKg);
  validateGender(patient.gender);
}

function validateAge(age) {
  if (!Number.isFinite(age) || age < 10 || age > 100) {
    throw new Error("Edad inválida: debe estar entre 10 y 100 años");
  }
}

function validateHeight(height) {
  if (!Number.isFinite(height) || height < 1.2 || height > 2.3) {
    throw new Error("Estatura inválida: debe estar entre 1.20 y 2.30 metros");
  }
}

function validateWeight(weight) {
  if (!Number.isFinite(weight) || weight < 30 || weight > 250) {
    throw new Error("Peso inválido: debe estar entre 30 y 250 kg");
  }
}

function validateGender(gender) {
  if (gender !== "male" && gender !== "female") {
    throw new Error("Género inválido: debe ser 'male' o 'female'");
  }
}
