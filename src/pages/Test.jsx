import { useMemo, useRef, useState } from "react";


// DOMAIN
import { createPatient } from "../domain/entities/patient";
import { calculateGEB } from "../domain/entities/energyFormulas";
import { calculateGET } from "../domain/entities/activityGET";
import { createPlan } from "../domain/entities/plan";
import { calculateMacros } from "../domain/entities/macros";
import { createMealDistribution } from "../domain/entities/mealDistribution";
import { createIngredientCatalog } from "../domain/entities/ingredientCatalog";
import { buildRecipe } from "../domain/entities/recipeBuilder";
import { assignRecipeToMeal } from "../domain/entities/mealRecipeAssignment";
import { createMealPlan } from "../domain/entities/mealPlan";

// DOCX
import { exportMealPlanToDocx } from "../infrastructure/docx/exportMealPlantoDocx";

const mockIngredients = [
  { id: "clara_huevo", name: "Clara de huevo", portion: 2, unit: "pieza", group: "animalProtein", equivalents: 1 },
  { id: "espinaca", name: "Espinaca", portion: 1, unit: "taza", group: "vegetables", equivalents: 1 },
  { id: "arroz", name: "Arroz cocido", portion: 0.5, unit: "taza", group: "cerealsWithoutFat", equivalents: 1 },
];

const mockRecipes = [
  {
    id: "r1",
    name: "Omelette con espinaca",
    ingredients: [
      { ingredientId: "clara_huevo", name: "Clara de huevo", quantity: 2 },
      { ingredientId: "espinaca", name: "Espinaca", quantity: 1 },
    ],
  },
  {
    id: "r2",
    name: "Omelette con arroz",
    ingredients: [
      { ingredientId: "clara_huevo", name: "Clara de huevo", quantity: 2 },
      { ingredientId: "arroz", name: "Arroz cocido", quantity: 1 },
    ],
  },
];

/* ================= CONSTANTS ================= */

const EQ_GROUPS = [
  { key: "vegetables", label: "Verduras" },
  { key: "fruits", label: "Frutas" },
  { key: "cerealsWithoutFat", label: "Cereales sin grasa" },
  { key: "animalProtein", label: "Proteína (AOA)" },
  { key: "fatsWithoutProtein", label: "Grasas sin proteína" },
  { key: "fatsWithProtein", label: "Grasas con proteína" },
];

const emptyEqMap = () =>
  EQ_GROUPS.reduce((acc, g) => {
    acc[g.key] = 0;
    return acc;
  }, {});

/* ================= COMPONENT ================= */

export default function MockFlowTest() {
  /* ---------------- Patient / energy / plan ---------------- */
  const [patientInput, setPatientInput] = useState({
    age: 30,
    heightMeters: 1.7,
    weightKg: 70,
    gender: "female",
  });

  const [objective, setObjective] = useState("general"); // maps to your domain
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [planCalories, setPlanCalories] = useState(2200);

  /* ---------------- Macros (editable) ---------------- */
  const [macroInput, setMacroInput] = useState({
    carbsPct: 55,
    proteinPct: 25,
  });

  /* ---------------- Equivalents: total + kcal/eq ---------------- */
  const [totalEquivalents, setTotalEquivalents] = useState(() => ({
    ...emptyEqMap(),
    vegetables: 4,
    fruits: 3,
    cerealsWithoutFat: 6,
    animalProtein: 5,
    fatsWithoutProtein: 4,
    fatsWithProtein: 0,
  }));

  // IMPORTANT: no invento SMAE kcal; queda editable.
  const [kcalPerEq, setKcalPerEq] = useState(() => ({
    ...emptyEqMap(),
    // defaults = 0 para que tú metas los reales (SMAE) cuando quieras
    vegetables: 0,
    fruits: 0,
    cerealsWithoutFat: 0,
    animalProtein: 0,
    fatsWithoutProtein: 0,
    fatsWithProtein: 0,
  }));

  /* ---------------- Meals (min 3 default) ---------------- */
  const nextMealId = useRef(4);
  const [mealsState, setMealsState] = useState(() => ([
    { mealId: "m1", mealName: "Desayuno", selectedRecipeId: "", equivalents: { ...emptyEqMap() } },
    { mealId: "m2", mealName: "Comida", selectedRecipeId: "", equivalents: { ...emptyEqMap() } },
    { mealId: "m3", mealName: "Cena", selectedRecipeId: "", equivalents: { ...emptyEqMap() } },
  ]));

  const [energyPreview, setEnergyPreview] = useState(null);
  const [status, setStatus] = useState("");

  /* ===================== Derived: Macro preview ===================== */

  const fatPct = 100 - (Number(macroInput.carbsPct) || 0) - (Number(macroInput.proteinPct) || 0);

  const macroValidation = useMemo(() => {
    const carbs = Number(macroInput.carbsPct) || 0;
    const protein = Number(macroInput.proteinPct) || 0;

    if (carbs < 0 || protein < 0) return { ok: false, msg: "Porcentajes no pueden ser negativos." };
    if (carbs + protein > 100) return { ok: false, msg: "Carbs + proteína exceden 100% (grasa sería negativa)." };
    if (fatPct < 0) return { ok: false, msg: "Grasa negativa no es válida." };
    return { ok: true, msg: "" };
  }, [macroInput.carbsPct, macroInput.proteinPct, fatPct]);

  const macroPreview = useMemo(() => {
    const calories = Number(planCalories) || 0;
    const w = Number(patientInput.weightKg) || 0;

    const carbsPctN = Number(macroInput.carbsPct) || 0;
    const proteinPctN = Number(macroInput.proteinPct) || 0;
    const fatPctN = 100 - carbsPctN - proteinPctN;

    const carbsKcal = (calories * carbsPctN) / 100;
    const proteinKcal = (calories * proteinPctN) / 100;
    const fatKcal = (calories * fatPctN) / 100;

    const carbsG = carbsKcal / 4;
    const proteinG = proteinKcal / 4;
    const fatG = fatKcal / 9;

    const safeGkg = (g) => (w > 0 ? g / w : 0);

    return {
      carbs: { pct: carbsPctN, kcal: carbsKcal, g: carbsG, gkg: safeGkg(carbsG) },
      protein: { pct: proteinPctN, kcal: proteinKcal, g: proteinG, gkg: safeGkg(proteinG) },
      fat: { pct: fatPctN, kcal: fatKcal, g: fatG, gkg: safeGkg(fatG) },
    };
  }, [planCalories, patientInput.weightKg, macroInput.carbsPct, macroInput.proteinPct]);

  /* ===================== Derived: Equivalents sums & kcal ===================== */

  const sumMealEquivalents = useMemo(() => {
    const sum = { ...emptyEqMap() };
    for (const meal of mealsState) {
      for (const g of EQ_GROUPS) {
        sum[g.key] += Number(meal.equivalents[g.key]) || 0;
      }
    }
    return sum;
  }, [mealsState]);

  const remainingEquivalents = useMemo(() => {
    const rem = { ...emptyEqMap() };
    for (const g of EQ_GROUPS) {
      rem[g.key] = (Number(totalEquivalents[g.key]) || 0) - (Number(sumMealEquivalents[g.key]) || 0);
    }
    return rem;
  }, [totalEquivalents, sumMealEquivalents]);

  const equivalentsValidation = useMemo(() => {
    for (const g of EQ_GROUPS) {
      const total = Number(totalEquivalents[g.key]) || 0;
      const used = Number(sumMealEquivalents[g.key]) || 0;
      if (used > total) {
        return { ok: false, msg: `Excediste el total de "${g.label}" (usado ${used} > total ${total}).` };
      }
      if (total < 0) return { ok: false, msg: `Total negativo en "${g.label}" no es válido.` };
    }
    return { ok: true, msg: "" };
  }, [totalEquivalents, sumMealEquivalents]);

  const kcalFromEquivalentsTotal = useMemo(() => {
    let kcal = 0;
    for (const g of EQ_GROUPS) {
      const qty = Number(totalEquivalents[g.key]) || 0;
      const k = Number(kcalPerEq[g.key]) || 0;
      kcal += qty * k;
    }
    return kcal;
  }, [totalEquivalents, kcalPerEq]);

  const mealKcal = useMemo(() => {
    const byMealId = {};
    for (const meal of mealsState) {
      let kcal = 0;
      for (const g of EQ_GROUPS) {
        kcal += (Number(meal.equivalents[g.key]) || 0) * (Number(kcalPerEq[g.key]) || 0);
      }
      byMealId[meal.mealId] = kcal;
    }
    return byMealId;
  }, [mealsState, kcalPerEq]);

  /* ===================== UI helpers ===================== */

  const updateMealField = (mealId, field, value) => {
    setMealsState((prev) => prev.map((m) => (m.mealId === mealId ? { ...m, [field]: value } : m)));
  };

  const updateMealEq = (mealId, groupKey, value) => {
    setMealsState((prev) =>
      prev.map((m) =>
        m.mealId === mealId
          ? { ...m, equivalents: { ...m.equivalents, [groupKey]: value } }
          : m
      )
    );
  };

  const addMeal = () => {
    const id = `m${nextMealId.current++}`;
    setMealsState((prev) => [
      ...prev,
      { mealId: id, mealName: `Comida ${prev.length + 1}`, selectedRecipeId: "", equivalents: { ...emptyEqMap() } },
    ]);
  };

  const removeMeal = (mealId) => {
    setMealsState((prev) => {
      if (prev.length <= 3) return prev; // mínimo 3
      return prev.filter((m) => m.mealId !== mealId);
    });
  };

  /* ===================== Flow ===================== */

  const canRun = macroValidation.ok && equivalentsValidation.ok;

  const runFlow = async () => {
    try {
      setStatus("⏳ Ejecutando flujo...");

      // Hard stop if invalid (no surprises)
      if (!macroValidation.ok) throw new Error(macroValidation.msg);
      if (!equivalentsValidation.ok) throw new Error(equivalentsValidation.msg);

      const patient = createPatient(patientInput);

      const gebResult = calculateGEB({ patient, objective });
      const get = calculateGET({ geb: gebResult.geb, activityLevel, patient });

      setEnergyPreview({ formula: gebResult.formula, geb: gebResult.geb, get });

      const plan = createPlan({ calories: Number(planCalories) || 0 });

      const macros = calculateMacros({
        calories: plan.calories,
        weightKg: patient.weightKg,
        activityType: "strength",
        percentages: {
          carbsPct: Number(macroInput.carbsPct) || 0,
          proteinPct: Number(macroInput.proteinPct) || 0,
        },
      });

      const ingredientCatalog = createIngredientCatalog(mockIngredients);

      const mealAssignments = mealsState.map((meal) => {
        const recipeData = mockRecipes.find((r) => r.id === meal.selectedRecipeId);
        if (!recipeData) throw new Error(`La comida "${meal.mealName}" no tiene receta`);

        const recipe = buildRecipe({
          name: recipeData.name,
          ingredientCatalog,
          ingredients: recipeData.ingredients,
        });

        // IMPORTANT: para que el dominio valide "final <= target",
        // aquí usamos la misma distribución como target y final (en este test).
        const mealForDomain = {
          mealId: meal.mealId,
          mealName: meal.mealName,
          targetEquivalents: meal.equivalents,
        };

        return assignRecipeToMeal({
          meal: mealForDomain,
          recipe,
          finalEquivalents: meal.equivalents,
        });
      });

      const mealPlan = createMealPlan({
        meals: mealAssignments,
        meta: { notes: "Mock Flow End-to-End", createdBy: "Nutrióloga (test)" },
      });

      await exportMealPlanToDocx({ patient, plan, macros, mealPlan });

      setStatus("✅ Flujo completo y Word generado");
    } catch (err) {
      console.error(err);
      setStatus(`❌ ${err.message}`);
    }
  };

  /* ===================== Render ===================== */

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
        {/* Header */}
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Mock Flow Test – End to End
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Inputs reales (paciente, macros, equivalentes, comidas) + recetas/ingredientes mock + Word.
          </p>
        </header>

        {/* Patient */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Paciente</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Edad</label>
              <input
                type="number"
                value={patientInput.age}
                onChange={(e) => setPatientInput({ ...patientInput, age: Number(e.target.value) })}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Estatura (m)</label>
              <input
                type="number"
                step="0.01"
                value={patientInput.heightMeters}
                onChange={(e) => setPatientInput({ ...patientInput, heightMeters: Number(e.target.value) })}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Peso (kg)</label>
              <input
                type="number"
                value={patientInput.weightKg}
                onChange={(e) => setPatientInput({ ...patientInput, weightKg: Number(e.target.value) })}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Género</label>
              <select
                value={patientInput.gender}
                onChange={(e) => setPatientInput({ ...patientInput, gender: e.target.value })}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
              >
                <option value="female">Mujer</option>
                <option value="male">Hombre</option>
              </select>
            </div>
          </div>
        </section>

        {/* Energy */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Energía</h2>
              <p className="mt-1 text-xs text-slate-500">
                Puedes escoger fórmula (opcional) y nivel de actividad.
              </p>
            </div>

            {energyPreview && (
              <div className="text-sm text-slate-700">
                <span className="mr-3">GEB: <strong>{Math.round(energyPreview.geb)}</strong></span>
                <span>GET: <strong>{Math.round(energyPreview.get)}</strong></span>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Fórmula (opcional)</label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
              >
                <option value="general">Mifflin (General)</option>
                <option value="muscle">Harris-Benedict (Masa)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Actividad física</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
              >
                <option value="sedentary">Sedentaria</option>
                <option value="light">Ligera</option>
                <option value="moderate">Moderada</option>
                <option value="intense">Intensa</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">Calorías del plan</label>
              <input
                type="number"
                value={planCalories}
                onChange={(e) => setPlanCalories(Number(e.target.value))}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
            </div>
          </div>
        </section>

        {/* Macros */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Macros</h2>
              <p className="mt-1 text-xs text-slate-500">Se muestran % + kcal + g/kg. Grasa se deriva y no puede ser negativa.</p>
            </div>

            {!macroValidation.ok && (
              <div className="text-sm font-medium text-rose-700">
                {macroValidation.msg}
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Inputs */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="text-xs font-medium text-slate-700">% Carbs</label>
              <input
                type="number"
                value={macroInput.carbsPct}
                onChange={(e) => setMacroInput({ ...macroInput, carbsPct: Number(e.target.value) })}
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
              <div className="mt-3 text-sm text-slate-700">
                <div><strong>{Math.round(macroPreview.carbs.kcal)}</strong> kcal</div>
                <div className="text-xs text-slate-600">{macroPreview.carbs.gkg.toFixed(2)} g/kg</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="text-xs font-medium text-slate-700">% Proteína</label>
              <input
                type="number"
                value={macroInput.proteinPct}
                onChange={(e) => setMacroInput({ ...macroInput, proteinPct: Number(e.target.value) })}
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
              />
              <div className="mt-3 text-sm text-slate-700">
                <div><strong>{Math.round(macroPreview.protein.kcal)}</strong> kcal</div>
                <div className="text-xs text-slate-600">{macroPreview.protein.gkg.toFixed(2)} g/kg</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-700">% Grasa (derivada)</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">
                {Math.round(macroPreview.fat.pct)}%
              </div>
              <div className="mt-2 text-sm text-slate-700">
                <div><strong>{Math.round(macroPreview.fat.kcal)}</strong> kcal</div>
                <div className="text-xs text-slate-600">{macroPreview.fat.gkg.toFixed(2)} g/kg</div>
              </div>
            </div>
          </div>
        </section>

        {/* Equivalents config */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Equivalentes del plan</h2>
              <p className="mt-1 text-xs text-slate-500">
                Define totales por grupo y el kcal/eq por grupo (editable). Esto habilita ver kcal por comida y overview.
              </p>
            </div>

            {!equivalentsValidation.ok && (
              <div className="text-sm font-medium text-rose-700">
                {equivalentsValidation.msg}
              </div>
            )}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-slate-600">
                <tr className="border-b border-slate-200">
                  <th className="py-2 text-left font-medium">Grupo</th>
                  <th className="py-2 text-left font-medium">Total eq</th>
                  <th className="py-2 text-left font-medium">kcal/eq</th>
                  <th className="py-2 text-left font-medium">kcal total</th>
                </tr>
              </thead>
              <tbody>
                {EQ_GROUPS.map((g) => {
                  const qty = Number(totalEquivalents[g.key]) || 0;
                  const k = Number(kcalPerEq[g.key]) || 0;
                  return (
                    <tr key={g.key} className="border-b border-slate-100">
                      <td className="py-2 text-slate-800">{g.label}</td>
                      <td className="py-2">
                        <input
                          type="number"
                          value={totalEquivalents[g.key]}
                          onChange={(e) =>
                            setTotalEquivalents({
                              ...totalEquivalents,
                              [g.key]: Number(e.target.value),
                            })
                          }
                          className="h-9 w-28 rounded-lg border border-slate-200 px-2 text-sm focus:ring-2 focus:ring-slate-200"
                        />
                      </td>
                      <td className="py-2">
                        <input
                          type="number"
                          value={kcalPerEq[g.key]}
                          onChange={(e) =>
                            setKcalPerEq({
                              ...kcalPerEq,
                              [g.key]: Number(e.target.value),
                            })
                          }
                          className="h-9 w-28 rounded-lg border border-slate-200 px-2 text-sm focus:ring-2 focus:ring-slate-200"
                        />
                      </td>
                      <td className="py-2 text-slate-800">
                        {Math.round(qty * k)} kcal
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td className="pt-3 font-medium text-slate-900" colSpan={3}>
                    kcal estimadas por equivalentes (total)
                  </td>
                  <td className="pt-3 font-semibold text-slate-900">
                    {Math.round(kcalFromEquivalentsTotal)} kcal
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Meals builder */}
        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Comidas</h2>
              <p className="mt-1 text-xs text-slate-500">
                Mínimo 3. Puedes agregar/eliminar. Ajusta equivalentes por comida y selecciona receta (mock).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={addMeal}
                className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 focus:ring-2 focus:ring-slate-300"
              >
                + Añadir comida
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {mealsState.map((meal) => {
              const recipe = mockRecipes.find((r) => r.id === meal.selectedRecipeId);
              const kcal = mealKcal[meal.mealId] || 0;

              return (
                <div key={meal.mealId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <label className="text-xs font-medium text-slate-700">Nombre de la comida</label>
                      <input
                        type="text"
                        value={meal.mealName}
                        onChange={(e) => updateMealField(meal.mealId, "mealName", e.target.value)}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-slate-200"
                      />
                    </div>

                    <div className="mt-1 flex items-center gap-3">
                      <div className="text-sm text-slate-700">
                        kcal (eq): <strong>{Math.round(kcal)}</strong>
                      </div>

                      <button
                        onClick={() => removeMeal(meal.mealId)}
                        disabled={mealsState.length <= 3}
                        className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-slate-700">Receta (mock)</label>
                      <select
                        value={meal.selectedRecipeId}
                        onChange={(e) => updateMealField(meal.mealId, "selectedRecipeId", e.target.value)}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:ring-2 focus:ring-slate-200"
                      >
                        <option value="">Selecciona receta</option>
                        {mockRecipes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>

                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="text-xs font-medium text-slate-700">Ingredientes (mock)</div>
                        {recipe ? (
                          <ul className="mt-2 space-y-1 text-sm text-slate-700">
                            {recipe.ingredients.map((i) => (
                              <li key={`${i.ingredientId}-${i.quantity}`}>
                                • {i.name} — {i.quantity}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="mt-2 text-sm text-slate-500">Selecciona una receta para ver ingredientes.</div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-medium text-slate-700">Equivalentes por comida</div>
                        <div className="text-xs text-slate-500">Validados contra el total del plan</div>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {EQ_GROUPS.map((g) => (
                          <div key={`${meal.mealId}-${g.key}`} className="flex flex-col gap-1">
                            <label className="text-[11px] text-slate-600">{g.label}</label>
                            <input
                              type="number"
                              value={meal.equivalents[g.key]}
                              onChange={(e) => updateMealEq(meal.mealId, g.key, Number(e.target.value))}
                              className="h-9 rounded-lg border border-slate-200 px-2 text-sm focus:ring-2 focus:ring-slate-200"
                            />
                            <div className="text-[11px] text-slate-500">
                              {Math.round((Number(meal.equivalents[g.key]) || 0) * (Number(kcalPerEq[g.key]) || 0))} kcal
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Overview + Execute */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Overview del plan</h2>
              <p className="mt-1 text-xs text-slate-500">
                Aquí validas totales vs usados y ejecutas el flujo.
              </p>
            </div>

            <button
              onClick={runFlow}
              disabled={!canRun}
              className="h-11 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 focus:ring-2 focus:ring-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Ejecutar flujo + Word
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-700">Macros (kcal)</div>
              <div className="mt-2 text-sm text-slate-800">
                Carbs: <strong>{Math.round(macroPreview.carbs.kcal)}</strong> kcal
              </div>
              <div className="text-sm text-slate-800">
                Prot: <strong>{Math.round(macroPreview.protein.kcal)}</strong> kcal
              </div>
              <div className="text-sm text-slate-800">
                Grasa: <strong>{Math.round(macroPreview.fat.kcal)}</strong> kcal
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-700">Equivalentes (kcal)</div>
              <div className="mt-2 text-sm text-slate-800">
                Total eq kcal: <strong>{Math.round(kcalFromEquivalentsTotal)}</strong>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                (Depende de kcal/eq que configures arriba)
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-700">Estado</div>
              <div className={`mt-2 text-sm ${status.startsWith("❌") ? "text-rose-700" : status.startsWith("✅") ? "text-emerald-700" : "text-slate-700"}`}>
                {status || "Listo."}
              </div>
              {!canRun && (
                <div className="mt-2 text-xs text-rose-700">
                  Bloqueado: corrige macros y/o distribución de equivalentes.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-slate-600">
                <tr className="border-b border-slate-200">
                  <th className="py-2 text-left font-medium">Grupo</th>
                  <th className="py-2 text-left font-medium">Total</th>
                  <th className="py-2 text-left font-medium">Usado (sum comidas)</th>
                  <th className="py-2 text-left font-medium">Restante</th>
                </tr>
              </thead>
              <tbody>
                {EQ_GROUPS.map((g) => (
                  <tr key={`ov-${g.key}`} className="border-b border-slate-100">
                    <td className="py-2 text-slate-800">{g.label}</td>
                    <td className="py-2">{Number(totalEquivalents[g.key]) || 0}</td>
                    <td className="py-2">{Number(sumMealEquivalents[g.key]) || 0}</td>
                    <td className={`py-2 font-medium ${remainingEquivalents[g.key] < 0 ? "text-rose-700" : "text-slate-800"}`}>
                      {Number(remainingEquivalents[g.key]) || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}