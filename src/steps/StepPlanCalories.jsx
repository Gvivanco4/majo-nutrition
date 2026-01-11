import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import NumberInput from "../ui/NumberInput";
import InlineError from "../ui/InlineError";
import Button from "../ui/Button";
import { createPlan } from "../domain/entities";

export default function StepPlanCalories({
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const energy = domain.energy;

  function updateCalories(value) {
    // ✅ SOLO draft (sin dominio)
    setDrafts((d) => ({
      ...d,
      plan: {
        ...d.plan,
        calories: value,
      },
    }));
  }

  function confirmCalories() {
    const calories = drafts.plan.calories;

    if (!Number.isFinite(calories)) return;

    const plan = safeRun(() =>
      createPlan({
        calories,
      })
    );

    if (!plan) return;

    setDomain((d) => ({
      ...d,
      plan,
    }));
  }

  const calories = drafts.plan.calories;
  const isTooLow =
    Number.isFinite(calories) && calories < 800;

  return (
    <Card>
      <SectionTitle
        title="Calorías del plan"
        subtitle="Definición del objetivo energético diario"
      />

      {energy?.geb && (
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border p-3">
            <p className="text-sm text-gray-500">GEB</p>
            <p className="font-medium">
              {energy.geb.geb} kcal
            </p>
          </div>

          {energy.get && (
            <div className="rounded-lg border p-3">
              <p className="text-sm text-gray-500">GET</p>
              <p className="font-medium">
                {energy.get.get} kcal
              </p>
            </div>
          )}
        </div>
      )}

      {!energy && (
        <p className="text-sm text-gray-500">
          Primero completa el cálculo energético.
        </p>
      )}

      {energy && (
        <div className="space-y-4">
          <Field
            label="Calorías del plan (kcal)"
            hint="Definidas por criterio clínico"
          >
            <NumberInput
              value={drafts.plan.calories ?? ""}
              onChange={updateCalories}
            />
          </Field>

          {isTooLow && (
            <p className="text-sm text-red-600">
              El plan debe ser ≥ 800 kcal
            </p>
          )}

          <Button
            onClick={confirmCalories}
            disabled={!Number.isFinite(calories)}
          >
            Confirmar calorías
          </Button>

          {domain.plan && (
            <div className="mt-4">
              <p className="text-sm text-gray-500">
                Calorías confirmadas
              </p>
              <p className="font-medium">
                {domain.plan.calories} kcal
              </p>
            </div>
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
