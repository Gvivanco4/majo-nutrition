import { useEffect, useMemo, useCallback } from "react";

import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import NumberInput from "../ui/NumberInput";
import InlineError from "../ui/InlineError";
import Select from "../ui/Select";
import MacroCaloriesSummaryCard from "../ui/MacroCaloriesSummaryCard";

import { calculateMacros } from "../domain/entities/index";

function toFiniteOrNull(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export default function StepMacros({
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const plan = domain.plan;
  const patient = domain.patient;
  const energy = domain.energy;
  const macros = domain.macros;

  const calories = plan?.calories ?? null;
  const weightKg = patient?.weightKg ?? null;

  // ---------- derived UX percents ----------
  const carbsPct = useMemo(() => toFiniteOrNull(drafts.macros?.carbs), [drafts.macros?.carbs]);
  const proteinPct = useMemo(
    () => toFiniteOrNull(drafts.macros?.protein),
    [drafts.macros?.protein]
  );

  const carbsSafe = carbsPct ?? 0;
  const proteinSafe = proteinPct ?? 0;

  const sumCP = carbsSafe + proteinSafe;
  const isOver100 = sumCP > 100;

  const fatPct = useMemo(() => {
    // grasa residual para cerrar a 100
    const residual = 100 - sumCP;
    return clamp(residual, 0, 100);
  }, [sumCP]);

  // ---------- init suggested percents (only once per activityType if user hasn't customized) ----------
  useEffect(() => {
    if (!macros?.reference?.suggestedPercents) return;

    setDrafts((d) => {
      const current = d.macros ?? {};
      // Si ya hay custom, no pisar
      if (current.carbs != null || current.protein != null) return d;

      const { carbsPct: sC, proteinPct: sP } = macros.reference.suggestedPercents;

      return {
        ...d,
        macros: {
          ...current,
          carbs: sC,
          protein: sP,
        },
      };
    });
  }, [macros?.activityType, macros?.reference?.suggestedPercents, setDrafts]);

  // ---------- core: recalculate macros from draft ----------
  const recalcFromDraft = useCallback(
    (draftMacros) => {
      if (!calories || !weightKg) return;
      const activityType = draftMacros.activityType;
      if (!activityType) return;

      const c = toFiniteOrNull(draftMacros.carbs);
      const p = toFiniteOrNull(draftMacros.protein);

      // Solo custom cuando ambos existen
      const hasCustom = c != null && p != null;

      // Si custom, bloquear si pasan 100
      if (hasCustom && c + p > 100) return;

      const result = safeRun(() =>
        calculateMacros({
          calories,
          weightKg,
          activityType,
          ...(hasCustom && {
            percentages: {
              carbsPct: c,
              proteinPct: p,
              fatPct: clamp(100 - (c + p), 0, 100), // ✅ cierra a 100
            },
          }),
        })
      );

      if (!result) return;

      setDomain((prev) => ({
        ...prev,
        macros: result,
      }));
    },
    [calories, weightKg, safeRun, setDomain]
  );

  // ---------- action: update draft + recompute ----------
  const updateMacro = useCallback(
    (key, value) => {
      setDrafts((prev) => {
        const next = {
          ...prev,
          macros: {
            ...(prev.macros ?? {}),
            [key]: value,
          },
        };

        // recalcular con el "next" real (sin depender de closures)
        recalcFromDraft(next.macros);

        return next;
      });
    },
    [setDrafts, recalcFromDraft]
  );

  return (
    <Card>
      <SectionTitle
        title="Distribución de macronutrientes"
        subtitle="Porcentaje energético del plan"
      />

      <Field label="Tipo de actividad (macros)">
        <Select
          value={drafts.macros?.activityType ?? ""}
          onChange={(v) => updateMacro("activityType", v)}
          options={[
            { value: "recreational", label: "Recreacional" },
            { value: "strength", label: "Fuerza / Gimnasio" },
            { value: "team", label: "Deporte de equipo" },
            { value: "endurance", label: "Resistencia / Endurance" },
          ]}
        />
      </Field>

      {(!plan || !patient || !energy) && (
        <p className="text-sm text-gray-500">
          Completa paciente, energía y calorías del plan.
        </p>
      )}

      {plan && patient && energy && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="% Carbohidratos">
              <NumberInput
                value={drafts.macros?.carbs ?? ""}
                onChange={(v) => updateMacro("carbs", v)}
                className={isOver100 ? "border-red-500 focus:ring-red-500" : ""}
              />
            </Field>

            <Field label="% Proteína">
              <NumberInput
                value={drafts.macros?.protein ?? ""}
                onChange={(v) => updateMacro("protein", v)}
                className={isOver100 ? "border-red-500 focus:ring-red-500" : ""}
              />
            </Field>

            <Field label="% Grasa (auto)">
              <NumberInput value={fatPct} disabled />
            </Field>

            {isOver100 && (
              <p className="mt-1 text-sm text-red-600">
                Carbohidratos + proteína no pueden superar 100%.
              </p>
            )}
          </div>

          {macros?.final && (
            <>
              <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
                <MacroBox label="Carbohidratos" data={macros.final.carbs} />
                <MacroBox label="Proteína" data={macros.final.protein} />
                <MacroBox label="Grasa" data={macros.final.fat} />
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4">
          <InlineError error={error} />
        </div>
      )}
    </Card>
  );
}

function MacroBox({ label, data }) {
  if (!data) return null;

  return (
    <div className="rounded-lg border border-gray-200 p-3">
      <p className="text-gray-500">{label}</p>
      <p className="font-medium">{data.kcal} kcal</p>
      <p className="text-xs text-gray-500">{data.gramsPerKg} g/kg</p>
    </div>
  );
}
