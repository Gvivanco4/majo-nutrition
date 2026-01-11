import { use, useEffect, useState } from "react";
import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import NumberInput from "../ui/NumberInput";
import { createEquivalents } from "../domain/entities/index";

/* ---------- helpers UI-only ---------- */

function getMacroStatus(actual, target) {
  if (!target || target === 0) return "neutral";

  const ratio = actual / target;

  if (ratio < 0.8) return "low";
  if (ratio > 1.2) return "high";
  return "ok";
}

function statusLabel(status) {
  switch (status) {
    case "low":
      return { text: "Bajo", color: "text-yellow-600" };
    case "high":
      return { text: "Alto", color: "text-red-600" };
    case "ok":
      return { text: "Adecuado", color: "text-green-600" };
    default:
      return { text: "-", color: "text-gray-400" };
  }
}

/* ---------- componente ---------- */

export default function StepEquivalents({
  drafts,
  setDrafts,
  domain,
  setDomain,
}) {
  const planCalories = domain.plan?.calories;
  const macrosFinal = domain.macros?.final;
  const equivalents = domain.equivalents;

  const [localError, setLocalError] = useState("");

  /* ---------- inicialización (defaults 4/2) ---------- */
  useEffect(() => {
    if (!planCalories || !macrosFinal) return;
    if (domain.equivalents) return;

    const result = createEquivalents({
      totalEquivalents: drafts.equivalents ?? {},
      planCalories,
      macros: macrosFinal,
      mode: "draft",
    });

    setDomain((d) => ({ ...d, equivalents: result }));
    setDrafts((d) => ({
      ...d,
      equivalents: result.totalEquivalents,
    }));
  }, [planCalories, macrosFinal, domain.equivalents]);

  function updateEquivalent(key, value) {
  const nextDraft = {
    ...drafts.equivalents,
    [key]: value,
  };

  if (!planCalories || !macrosFinal) return;

  // 🔎 simulación
  const simulated = createEquivalents({
    totalEquivalents: nextDraft,
    planCalories,
    macros: macrosFinal,
    mode: "draft",
  });

  // ⛔ bloqueo UX
  if (simulated.impact.totalKcal > planCalories) {
    setLocalError(
      "Los equivalentes exceden las calorías del plan."
    );
    return;
  }

  // ✅ válido → aplicar
  setLocalError("");

  setDrafts((d) => ({
    ...d,
    equivalents: nextDraft,
  }));

  setDomain((d) => ({
    ...d,
    equivalents: simulated,
  }));

  setDrafts((d) => ({
    ...d,
    equivalents: simulated.totalEquivalents,
  }));
}

  /* ---------- feedback ---------- */

  const impact = equivalents?.impact;

  const kcalProgress = impact
    ? Math.round((impact.totalKcal / planCalories) * 100)
    : 0;

  const macroStatus = impact
    ? {
        carbs: getMacroStatus(
          impact.macroKcal.carbs,
          macrosFinal.carbs.kcal
        ),
        protein: getMacroStatus(
          impact.macroKcal.protein,
          macrosFinal.protein.kcal
        ),
        fat: getMacroStatus(
          impact.macroKcal.fat,
          macrosFinal.fat.kcal
        ),
      }
    : {};

  return (
    <Card>
      <SectionTitle
        title="Equivalentes totales"
        subtitle="Ajusta equivalentes guiándote por el progreso nutricional"
      />

      {(!planCalories || !macrosFinal) && (
        <p className="text-sm text-gray-500">
          Completa primero calorías y macronutrientes.
        </p>
      )}

      {planCalories && macrosFinal && (
        <>
          {/* ---------- Inputs ---------- */}
          <div className="grid grid-cols-2 gap-4">
            {[
              ["vegetables", "Verduras"],
              ["fruits", "Frutas"],
              ["cerealsWithoutFat", "Cereales sin grasa"],
              ["animalProtein", "Proteína animal"],
              ["fatsWithoutProtein", "Grasas sin proteína"],
              ["fatsWithProtein", "Grasas con proteína"],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                <NumberInput
                  min={0}
                  value={drafts.equivalents?.[key] ?? ""}
                  onChange={(v) =>
                    updateEquivalent(key, v)
                  }
                />
              </Field>
            ))}
          </div>

          {/* ---------- Feedback ---------- */}
          {impact && (
            <div className="mt-6 rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-700">
                Progreso del plan
              </p>

              <div className="mt-2 text-sm text-gray-600">
                Calorías:{" "}
                <strong>
                  {impact.totalKcal} / {planCalories} kcal
                </strong>{" "}
                ({kcalProgress}%)
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                {["carbs", "protein", "fat"].map(
                  (macro) => {
                    const { text, color } =
                      statusLabel(
                        macroStatus[macro]
                      );

                    return (
                      <div
                        key={macro}
                        className="rounded border bg-white p-2 text-center"
                      >
                        <div className="capitalize">
                          {macro}
                        </div>
                        <div
                          className={`mt-1 font-medium ${color}`}
                        >
                          {text}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {localError && (
                <p className="mt-3 text-sm text-red-600">
                  {localError}
                </p>
              )}


              <p className="mt-3 text-xs text-gray-500">
                Ajusta los equivalentes hasta que todos
                los indicadores estén en rango. La
                validación final se realizará al
                continuar.
              </p>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
