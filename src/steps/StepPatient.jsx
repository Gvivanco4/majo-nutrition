import { useState } from "react";
import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import NumberInput from "../ui/NumberInput";
import Select from "../ui/Select";
import InlineError from "../ui/InlineError";
import { createPatient } from "../domain/entities/index";

export default function StepPatient({
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const [touched, setTouched] = useState(false);

  function isDraftComplete(draft) {
    return (
      draft.age !== undefined &&
      draft.height !== undefined &&
      draft.weight !== undefined &&
      draft.gender
    );
  }

  function mapPatientDraftToDomain(draft) {
  return {
    age: draft.age,
    heightMeters: draft.height, // 🔑 CLAVE
    weightKg: draft.weight,
    gender: draft.gender,
  };
}


  function updateField(field, value) {
    setTouched(true);

    const nextDraft = {
      ...drafts.patient,
      [field]: value,
    };

    setDrafts((d) => ({
      ...d,
      patient: nextDraft,
    }));

    // 🔒 UI rule: no dominio hasta que esté completo
    if (!isDraftComplete(nextDraft)) return;

    const patient = safeRun(() =>
  createPatient(mapPatientDraftToDomain(nextDraft))
);


    if (patient) {
      setDomain((d) => ({
        ...d,
        patient,
      }));
    }
  }

  return (
    <Card>
      <SectionTitle
        title="Datos del paciente"
        subtitle="Información básica para cálculos nutricionales"
      />

      <div className="grid grid-cols-2 gap-4">
        <Field label="Edad">
          <NumberInput
            value={drafts.patient.age ?? ""}
            onChange={(v) => updateField("age", v)}
          />
        </Field>

        <Field label="Estatura (m)">
          <NumberInput
            step="0.01"
            value={drafts.patient.height ?? ""}
            onChange={(v) => updateField("height", v)}
          />
        </Field>

        <Field label="Peso (kg)">
          <NumberInput
            value={drafts.patient.weight ?? ""}
            onChange={(v) => updateField("weight", v)}
          />
        </Field>

        <Field label="Género">
          <Select
            value={drafts.patient.gender ?? ""}
            onChange={(v) => updateField("gender", v)}
            options={[
              { value: "male", label: "Masculino" },
              { value: "female", label: "Femenino" },
            ]}
          />
        </Field>
      </div>

      {/* ⚠️ Error SOLO cuando ya hubo interacción */}
      {touched && error && (
        <div className="mt-4">
          <InlineError error={error} />
        </div>
      )}
    </Card>
  );
}
