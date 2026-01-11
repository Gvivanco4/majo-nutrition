export const GENDER_LABEL = {
  male: "Hombre",
  female: "Mujer",
};

export const GEB_METHOD_LABEL = {
  mifflin: "Mifflin-St Jeor",
  harris: "Harris-Benedict",
  fao: "FAO / OMS",
};

export const ACTIVITY_LABEL = {
  sedentary: "Sedentario",
  light: "Ligero",
  moderate: "Moderado",
  intense: "Intenso",
};

export const EQUIVALENT_LABEL = {
  vegetables: "Verduras",
  fruits: "Frutas",
  cerealsWithoutFat: "Cereales s/grasa",
  fatsWithoutProtein: "Grasas s/proteína",
  fatsWithProtein: "Grases con proteína",
  animalProtein: "Proteína de orígen animal",
};

export const EMPTY_EQUIVALENTS = {
  vegetables: "",
  fruits: "",
  cerealsWithoutFat: "",
  fatsWithoutProtein: "",
  fatsWithProtein: "",
  animalProtein: "",
};

export const EMPTY_MEAL = {
  mealId: "",
  mealName: "",
  targetSummary: "",
  targetEquivalents: {
    vegetables: "",
    fruits: "",
    cerealsWithoutFat: "",
    fatsWithoutProtein: "",
    fatsWithProtein: "",
    animalProtein: "",
  },
  recipeOptions: [],
  resolvedRecipes: [
    { name: "", ingredients: [] },
    { name: "", ingredients: [] },
    { name: "", ingredients: [] },
    { name: "", ingredients: [] },
  ],
};
