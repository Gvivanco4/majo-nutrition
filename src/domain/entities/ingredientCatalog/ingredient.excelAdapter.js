import * as XLSX from "xlsx";

export async function loadIngredientCatalog() {
  const response = await fetch("data/Equivalentes.xlsx");

  if (!response.ok) {
    throw new Error("No se pudo cargar el catálogo de ingredientes");
  }

  const buffer = await response.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    defval: null,
  });



  validateIngredientExcel(rows);

  return rows.map(normalizeIngredientRow);
}

/* ---------- validation ---------- */

function validateIngredientExcel(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("El catálogo de ingredientes está vacío");
  }

  const requiredHeaders = [
    "id",
    "ingredient",
    "portion",
    "unit",
    "group",
    "equivalents",
  ];

  requiredHeaders.forEach((h) => {
    if (!(h in rows[0])) {
      throw new Error(`Falta la columna requerida: ${h}`);
    }
  });
}

/* ---------- normalization ---------- */

function normalizeIngredientRow(row) {
  return {
    id: Number(row.id),
    ingredient: String(row.ingredient).trim(),
    portion: Number(row.portion),
    unit: String(row.unit).trim(),
    group: String(row.group).trim(),
    equivalents: Number(row.equivalents),
  };
}
