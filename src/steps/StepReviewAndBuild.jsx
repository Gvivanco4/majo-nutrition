import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Button from "../ui/Button";
import InlineError from "../ui/InlineError";
import Divider from "../ui/Divider";
import PlanOverview from "../ui/PlanOverview.jsx";

import { buildNutritionPlanSnapshot } from "../infrastructure/buildNutritionPlanSnapshot.js";
import { createMealPlan } from "../domain/entities/index";
import { exportMealPlanToWord } from "../infrastructure/buildNutritionPlanSnapshot.js/exportMealPlanToWord.js";
import { useMemo } from "react";

export default function StepReviewAndBuild({
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const {
    mealDistribution,
    ingredientCatalog,
    mealPlan,
    recipes
  } = domain || {};

  const recipesById = useMemo(() => {
  if (!domain?.recipes) return new Map();
  return new Map(domain.recipes.map((r) => [r.id, r]));
}, [domain?.recipes]);

  const canBuild =
    Boolean(mealDistribution?.meals?.length) &&
    Boolean(ingredientCatalog)

  // function handleBuildFinalPlan() {
  //   const result = safeRun(() => {
  //     // 1️⃣ Construir snapshot final (read-only)
  //     const snapshot = buildNutritionPlanSnapshot(domain, {
  //       recipesById,
  //       ingredientCatalog,
  //     });

  //     // 2️⃣ Crear MealPlan inmutable
  //     return createMealPlan({
  //       snapshot,
  //       meta: {
  //         source: "nutri-spa",
  //         createdAt: new Date().toISOString(),
  //       },
  //     });
  //   });

  //   if (!result) return;

  //   setDomain((prev) => ({
  //     ...prev,
  //     mealPlan: result,
  //   }));
  // }

  async function handleExportWord() {
  await safeRun(async () => {
    // 1️⃣ Construir snapshot final
    const snapshot = buildNutritionPlanSnapshot(domain, {
      recipesById,
      ingredientCatalog,
    });

    // 2️⃣ Crear MealPlan inmutable
    const mealPlanBuilt = createMealPlan({
      snapshot,
      meta: {
        source: "nutri-spa",
        createdAt: new Date().toISOString(),
      },
    });

    // 3️⃣ Persistir en domain (opcional pero recomendado)
    setDomain((prev) => ({
      ...prev,
      mealPlan: mealPlanBuilt,
    }));

    // 4️⃣ Exportar Word
    await exportMealPlanToWord({
      snapshot: mealPlanBuilt.snapshot,
      fileName: "TemplateEjemplo.docx",
    });
  });
}



  return (
    <Card>
      <SectionTitle
        title="Resumen y generación del plan"
        subtitle="Validación final antes de generar el plan alimenticio"
      />

      {!canBuild && (
        <p className="text-sm text-gray-500">
          Completa todos los pasos anteriores antes de generar el plan final.
        </p>
      )}

      {canBuild && (
  <>
    <PlanOverview
      snapshot={buildNutritionPlanSnapshot(domain, {
        recipesById,
        ingredientCatalog,
      })}
    />
    <Divider />
  </>
)}

      {canBuild && (

          <div className="mt-4 flex justify-end">
            <Button variant="secondary" onClick={handleExportWord}>
              Exportar a Word
            </Button>
          </div>
      )}

    </Card>
  );
}

/* =========================
   UI helpers
   ========================= */

function SummaryBlock({ title, children }) {
  return (
    <div className="mt-4">
      <p className="mb-1 text-sm font-medium text-gray-700">
        {title}
      </p>
      <div className="overflow-auto rounded-lg bg-gray-50 p-3">
        {children}
      </div>
    </div>
  );
}
