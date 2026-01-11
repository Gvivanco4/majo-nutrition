const DEFAULT_BASE_EQUIVALENTS = {
  vegetables: 4,
  fruits: 2,
};

export function initializeEquivalents(rawEquivalents) {
  // Si ya existe al menos un valor definido, NO inicializamos
  const hasAnyValue =
    rawEquivalents &&
    Object.values(rawEquivalents).some(
      (v) => Number.isFinite(Number(v))
    );

  if (hasAnyValue) {
    return rawEquivalents;
  }

  return {
    vegetables: DEFAULT_BASE_EQUIVALENTS.vegetables,
    fruits: DEFAULT_BASE_EQUIVALENTS.fruits,
  };
}
