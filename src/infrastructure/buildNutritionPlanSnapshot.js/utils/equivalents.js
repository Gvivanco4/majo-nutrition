import { EQUIVALENT_LABEL } from "../constants/labels";

const ALL_EQUIVALENT_KEYS = [
  "vegetables",
  "fruits",
  "cerealsWithoutFat",
  "fatsWithoutProtein",
  "fatsWithProtein",
  "animalProtein",
];

export function normalizeEquivalents(equivalents = {}) {
  return Object.fromEntries(
    Object.entries(equivalents).filter(
      ([, value]) => Number.isFinite(value) && value > 0
    )
  );
}

export function normalizeEquivalentsForExport(equivalents = {}) {
  const normalized = normalizeEquivalents(equivalents);

  return Object.fromEntries(
    ALL_EQUIVALENT_KEYS.map(key => [
      key,
      normalized[key] ?? "",
    ])
  );
}

export function summarizeEquivalents(equivalents = {}) {
  const normalized = normalizeEquivalents(equivalents);
  const entries = Object.entries(normalized);

  if (entries.length === 0) return "-";

  return entries
    .map(([key, value]) => `${EQUIVALENT_LABEL[key] ?? key} ${value}`)
    .join(", ");
}
