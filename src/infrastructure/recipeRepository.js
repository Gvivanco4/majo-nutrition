const STORAGE_KEY = "nutri_saved_recipes";

/* ---------- base ---------- */
function read() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function write(data) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );
}

/* ---------- API ---------- */
export function getSavedRecipes() {
  return read();
}

export function saveRecipe(recipe) {
  const all = read();

  if (all.some((r) => r.id === recipe.id)) {
    throw new Error("La receta ya existe");
  }

  write([...all, recipe]);
}

export function updateRecipe(recipe) {
  const all = read();

  write(
    all.map((r) =>
      r.id === recipe.id ? recipe : r
    )
  );
}

export function deleteRecipe(recipeId) {
  write(read().filter((r) => r.id !== recipeId));
}

/* ---------- export ---------- */
export function exportRecipesToJson() {
  const data = read();

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nutri_recipes.json";
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- import ---------- */
export function importRecipesFromJson(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed))
          throw new Error("Formato inválido");

        parsed.forEach((r) => {
          if (!r.id || !r.name)
            throw new Error("Receta inválida");
        });

        write(parsed);
        resolve(parsed);
      } catch (e) {
        reject(e);
      }
    };

    reader.readAsText(file);
  });
}
