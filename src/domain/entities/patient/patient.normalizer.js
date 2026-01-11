export function normalizePatientInput(raw) {
  return {
    age: Number(raw.age),
    heightMeters: normalizeHeight(raw.heightMeters),
    weightKg: Number(raw.weightKg),
    gender: normalizeGender(raw.gender),
  };
}

function normalizeHeight(value) {
  if (typeof value === "string") {
    // Permite coma decimal: "1,68"
    return Number(value.replace(",", "."));
  }
  return Number(value);
}

function normalizeGender(value) {
  if (!value) return value;

  const normalized = value.toLowerCase();

  if (normalized === "m" || normalized === "male") return "male";
  if (normalized === "f" || normalized === "female") return "female";

  return value;
}
