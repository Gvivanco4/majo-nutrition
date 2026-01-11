import { normalizeEquivalentsForExport } from "../utils/equivalents";

export function buildEquivalentsSnapshot(equivalents) {
  return {
    total: normalizeEquivalentsForExport(equivalents.totalEquivalents),
    impact: equivalents.impact,
  };
}
