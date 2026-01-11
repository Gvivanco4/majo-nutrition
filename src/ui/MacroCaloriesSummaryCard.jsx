export default function MacroCaloriesSummaryCard({ macros }) {
  if (!macros?.final) return null;

 const carbsKcal = Number(macros.final.carbs.kcal);
  const proteinKcal = Number(macros.final.protein.kcal);
  const fatKcal = Number(macros.final.fat.kcal);

  const planCalories = Number(macros.calories);

  const macrosTotal = carbsKcal + proteinKcal + fatKcal;
  const delta = macrosTotal - planCalories;

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-sm font-medium text-gray-700">
        Validación calórica
      </p>

      <div className="mt-3 space-y-1 text-sm">
        <div className="flex justify-between">
          <span>Calorías del plan</span>
          <span className="font-medium">{planCalories} kcal</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Carbohidratos</span>
          <span>{carbsKcal} kcal</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Proteína</span>
          <span>{proteinKcal} kcal</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Grasa</span>
          <span>{fatKcal} kcal</span>
        </div>

       
      </div>
    </div>
  );
}
