export function OverviewCard({ title, children }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <div className="mb-3 text-sm font-semibold text-gray-900">
        {title}
      </div>
      <div className="space-y-2">
        {children}
      </div>
    </div>
  );
}

export function OverviewRow({ label, children }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium text-gray-900">{children}</span>
    </div>
  );
}

export function prettyEquivalent(key) {
  const map = {
    vegetables: "Verduras",
    fruits: "Frutas",
    cerealsWithoutFat: "Cereales s/ grasa",
    fatsWithoutProtein: "Grasas s/ proteína",
    fatsWithProtein: "Grasas c/ proteína",
    animalProtein: "Proteína animal",
  };
  return map[key] ?? key;
}
