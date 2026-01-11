export function round2(n) {
  const x = Number(n) || 0;
  return Math.round(x * 100) / 100;
}

export function prettyGroupName(key) {
  const map = {
    vegetables: "Vegetales",
    fruits: "Frutas",
    cerealsWithoutFat: "Cereales sin grasa",
    animalProtein: "Proteína animal",
    fatsWithoutProtein: "Grasas sin proteína",
    fatsWithProtein: "Grasas con proteína",
  };
  return map[key] || String(key);
}