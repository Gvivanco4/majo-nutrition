const VALID_GROUPS = [
  "vegetables",
  "fruits",
  "cerealsWithoutFat",
  "cerealsWithFat",
  "animalProtein",
  "fatsWithoutProtein",
  "fatsWithProtein",
];

export function validateIngredientRow(row) {
 if (
    !Number.isFinite(row.id) ||
    row.id <= 0 ||
    !row.ingredient ||
    String(row.ingredient).trim() === ""
  ) {
    throw new Error("Ingrediente inválido: falta id o nombre");
  }

  if (!VALID_GROUPS.includes(row.group)) {
    throw new Error(
      `Grupo SMAE inválido para ingrediente ${row.name}`
    );
  }

  if (!Number.isFinite(row.equivalents) || row.equivalents <= 0) {
    throw new Error(
      `Equivalentes inválidos para ingrediente ${row.name}`
    );
  }

  if (!Number.isFinite(row.portion) || row.portion <= 0) {
    throw new Error(
      `Porción inválida para ingrediente ${row.name}`
    );
  }

  if (!row.unit) {
    throw new Error(
      `Unidad inválida para ingrediente ${row.name}`
    );
  }
}
