export function buildMacrosSnapshot(macros) {
  return {
    usedSuggestedMacros: macros.usedSuggestedMacros,
    usedSuggestedMacrosLabel: macros.usedSuggestedMacros ? "Sí" : "No",
    final: macros.final,
  };
}
