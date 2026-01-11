import { useState, useEffect } from "react";

import WizardStepper from "../wizard/WizardStepper";
import WizardStepRenderer from "../wizard/WizardStepRenderer";
import WizardNav from "../wizard/wizardNav";
import { loadIngredientCatalog } from "../domain/entities/ingredientCatalog/ingredient.excelAdapter";
import { createIngredientCatalog } from "../domain/entities";


export default function NutriWizardPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [lastError, setLastError] = useState(null);

  const initialDomain = {
  ingredientCatalog: null,

  patient: null,
  energy: null,
  plan: null,
  macros: null,
  equivalents: null,
  mealDistribution: null,
};


  // drafts (UI only)
  const [drafts, setDrafts] = useState({
    patient: {},
    energy: {},
    plan: {},
    macros: {},
    equivalents: {},
    meals: [],
  });

  // domain entities (source of truth)
  const [domain, setDomain] = useState(initialDomain);

  function safeRun(fn) {
    try {
      const result = fn();
      setLastError(null);
      return result;
    } catch (err) {
      setLastError(err);
      return null;
    }
  }

  useEffect(() => {
  async function bootstrap() {
    try {
      const rows = await loadIngredientCatalog();
      const ingredientCatalog = createIngredientCatalog(rows);

      setDomain((d) => ({
        ...d,
        ingredientCatalog,
      }));
    } catch (err) {
      console.error(err);
      setLastError(err);
    }
  }

  bootstrap();
}, []);

if (!domain.ingredientCatalog) {
  return (
    <div className="p-6 text-sm text-gray-500">
      Cargando catálogo de ingredientes…
    </div>
  );
}



return (
  <div className="grid grid-cols-[1fr_420px] gap-6">
    <div>
      <WizardStepper currentStep={currentStep} />

      <WizardStepRenderer
        step={currentStep}
        drafts={drafts}
        setDrafts={setDrafts}
        domain={domain}
        setDomain={setDomain}
        safeRun={safeRun}
        error={lastError}
      />

      <div className="mb-4 flex justify-end">
</div>


      <WizardNav
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
        domain={domain}
      />
    </div>

  </div>
);

}
