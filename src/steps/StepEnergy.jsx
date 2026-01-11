import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import Select from "../ui/Select";
import InlineError from "../ui/InlineError";

import {
  calculateGEB,
  calculateGET,
} from "../domain/entities/index";

export default function StepEnergy({
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const patient = domain.patient;

  function updateEnergy(field, value) {
    const nextDraft = {
      ...drafts.energy,
      [field]: value,
    };

    setDrafts((d) => ({
      ...d,
      energy: nextDraft,
    }));

    if (!patient) return;

    if (!nextDraft.objective) return;


    const gebResult = safeRun(() =>
      calculateGEB({
        patient,
        objective: nextDraft.objective,
        formulaOverride: nextDraft.formulaOverride,
      })
    );

    if (!gebResult) return;

    if (!nextDraft.activityLevel) {
    // cuando SOLO hay GEB
    setDomain((d) => ({
      ...d,
      energy: {
        geb: gebResult,
        get: null,
      },
    }));
    return;
  }

    const getResult = safeRun(() =>
    calculateGET({
      geb: gebResult.geb,
      activityLevel: nextDraft.activityLevel,
      patient: domain.patient,
    })
  );

    if (!getResult) return;

    setDomain((d) => ({
      ...d,
      energy: {
        geb: gebResult,
        get: getResult,
      },
    }));
  }



  return (
    <Card>
      <SectionTitle
        title="Cálculo energético"
        subtitle="Gasto energético basal y total"
      />

      {!patient && (
        <p className="text-sm text-gray-500">
          Completa primero los datos del paciente.
        </p>
      )}

      {patient && (
        <div className="space-y-4">
          <Field label="Objetivo nutricional">
            <Select
              value={drafts.energy.objective ?? ""}
              onChange={(v) =>
                updateEnergy("objective", v)
              }
              options={[
                {
                  value: "general",
                  label: "General",
                },
                {
                  value: "muscle",
                  label: "Desarrollo Masa Muscular",
                }
              ]}
            />
          </Field>

          <Field label="Fórmula (opcional)">
            <Select
              value={
                drafts.energy.formulaOverride ?? ""
              }
              onChange={(v) =>
                updateEnergy(
                  "formulaOverride",
                  v || null
                )
              }
              options={[
                {
                  value: "mifflin",
                  label: "Mifflin-St Jeor",
                },
                {
                  value: "harris",
                  label: "Harris-Benedict",
                },
                {
                  value: "fao",
                  label: "FAO / OMS",
                },
              ]}
            />
          </Field>

          <Field label="Nivel de actividad">
            <Select
              value={
                drafts.energy.activityLevel ?? ""
              }
              onChange={(v) =>
                updateEnergy(
                  "activityLevel",
                  v
                )
              }
              options={[
            { value: "sedentary", label: "Sedentario" },
            { value: "light", label: "Ligera" },
            { value: "moderate", label: "Moderada" },
            { value: "intense", label: "Intensa" },
          ]}

            />
          </Field>



          {domain.energy?.geb && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <EnergyValue
                label="GEB"
                value={domain.energy.geb.geb}
              />

              {domain.energy.get !== null && (
              <EnergyValue
                label="GET"
                value={domain.energy.get.get}
              />
              )}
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

function EnergyValue({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 p-3">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium">{value} kcal</p>
    </div>
  );
}
