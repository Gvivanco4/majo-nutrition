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
  const orderedKeys = [
    "animalProtein",
    "cerealsWithoutFat",
    "vegetables",
    "fatsWithoutProtein",
    "fatsWithProtein",
  ];
  const orderedEntries = orderedKeys
    .filter(key => normalized[key] != null)
    .map(key => [key, normalized[key]]);
  const remainingEntries = Object.entries(normalized).filter(
    ([key]) => !orderedKeys.includes(key)
  );
  const entries = [...orderedEntries, ...remainingEntries];

  if (entries.length === 0) return "-";

  return entries
    .map(([key, value]) => `${value} ${EQUIVALENT_LABEL[key] ?? key}`)
    .join(", ");
}
