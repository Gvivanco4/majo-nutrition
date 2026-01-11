export function createMealPlan({ snapshot, meta }) {
  if (!snapshot) {
    throw new Error("MealPlan requires a snapshot");
  }

  return {
    snapshot,

    meta: {
      source: meta?.source ?? "unknown",
      createdAt: meta?.createdAt ?? new Date().toISOString(),
      ...meta,
    },
  };
}

