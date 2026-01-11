export default function RecipePreview({
  recipe,
  suggestedEquivalents,
}) {
  return (
    <div className="text-sm text-gray-600 space-y-2">
      <p className="font-medium">{recipe.name}</p>

      <ul className="list-disc list-inside">
        {recipe.ingredients.map((ing) => (
          <li key={ing.ingredientId}>
            Ingrediente #{ing.ingredientId} –{" "}
            {ing.quantity} porciones
          </li>
        ))}
      </ul>

      <div className="mt-2">
        <p className="font-medium">
          Equivalentes sugeridos:
        </p>
        <ul className="list-disc list-inside">
          {Object.entries(suggestedEquivalents).map(
            ([group, value]) => (
              <li key={group}>
                {group}: {value} eq
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
}
