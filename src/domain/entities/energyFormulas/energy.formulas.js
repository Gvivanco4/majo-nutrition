export function mifflinStJeor(patient) {
  const heightCm = patient.heightMeters * 100;

  if (patient.gender === "male") {
    return (
      10 * patient.weightKg +
      6.25 * heightCm -
      5 * patient.age +
      5
    );
  }

  return (
    10 * patient.weightKg +
    6.25 * heightCm -
    5 * patient.age -
    161
  );
}

export function harrisBenedict(patient) {
  const heightCm = patient.heightMeters * 100;

  if (patient.gender === "male") {
    return (
      88.362 +
      13.397 * patient.weightKg +
      4.799 * heightCm -
      5.677 * patient.age
    );
  }

  return (
    447.593 +
    9.247 * patient.weightKg +
    3.098 * heightCm -
    4.33 * patient.age
  );
}

export function faoWho(patient) {
  const { weightKg, age, gender } = patient;

  if (gender === "male") {
    if (age >= 18 && age < 30) return 15.3 * weightKg + 679;
    if (age >= 30 && age < 60) return 11.6 * weightKg + 879;
    return 13.5 * weightKg + 487;
  }

  if (age >= 18 && age < 30) return 14.7 * weightKg + 496;
  if (age >= 30 && age < 60) return 8.7 * weightKg + 829;
  return 10.5 * weightKg + 596;
}
