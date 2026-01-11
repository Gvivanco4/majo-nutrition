import { validateIngredientRow } from "./ingredientCatalog.validation";

/**
 * rows: Array de ingredientes (desde Excel ya parseado)
 */
export function createIngredientCatalog(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El catálogo de ingredientes está vacío");
  }

  rows.forEach(validateIngredientRow);

  const byId = {};
  const byGroup = {};

  rows.forEach((row) => {
    byId[row.id] = row;

    if (!byGroup[row.group]) {
      byGroup[row.group] = [];
    }
    byGroup[row.group].push(row);
  });

  return {
    getAll() {
      return rows;
    },

    getById(id) {
      return byId[id] || null;
    },

    getByGroup(group) {
      return byGroup[group] || [];
    },

    /**
     * Calcula equivalentes reales según cantidad usada
     * quantity = múltiplos de la porción base
     */
    calculateEquivalents({ ingredientId, quantity }) {
      const ingredient = byId[ingredientId];

      if (!ingredient) {
        throw new Error("Ingrediente no encontrado");
      }

      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new Error("Cantidad inválida de ingrediente");
      }

      return {
        group: ingredient.group,
        equivalents:
          ingredient.equivalents * quantity,
      };
    },
  };
}
