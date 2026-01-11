import { useEffect, useState } from "react";

import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";
import Field from "../ui/Field";
import NumberInput from "../ui/NumberInput";
import Button from "../ui/Button";
import InlineError from "../ui/InlineError";

import { createMealDistribution } from "../domain/entities/index";
import EquivalentsReferenceCard from "../ui/EquivalentsReferenceCard";

/* ---------- constantes ---------- */

const EQUIVALENT_KEYS = [
  "vegetables",
  "fruits",
  "cerealsWithoutFat",
  "animalProtein",
  "fatsWithoutProtein",
  "fatsWithProtein",
];

/* ---------- Step ---------- */

export default function StepMealDistribution({
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  error,
}) {
  const totalEquivalents =
    domain?.equivalents?.totalEquivalents;

  const [localError, setLocalError] = useState("");

  /* ---------- helpers ---------- */

  function rebuild(meals) {
    const created = safeRun(() =>
      createMealDistribution({
        totalEquivalents,
        meals,
      })
    );

    if (!created) return;

    setDomain((d) => ({
      ...d,
      mealDistribution: created,
    }));
  }

  /* ---------- actions ---------- */

  function addMeal() {
    const nextMeals = [
      ...(drafts.mealDistribution?.meals ?? []),
      {
        mealId: crypto.randomUUID(),
        mealName: "Nueva comida",
        targetEquivalents: {},
        recipes: [], // 👈 clave para StepRecipes
      },
    ];

    setDrafts((d) => ({
      ...d,
      mealDistribution: { meals: nextMeals },
    }));

    rebuild(nextMeals);
  }

  function removeMeal(mealId) {
    const nextMeals =
      drafts.mealDistribution.meals.filter(
        (m) => m.mealId !== mealId
      );

    setDrafts((d) => ({
      ...d,
      mealDistribution: { meals: nextMeals },
    }));

    rebuild(nextMeals);
  }

  function updateMeal(mealId, patch) {
    const nextMeals =
      drafts.mealDistribution.meals.map((meal) => {
        if (meal.mealId !== mealId) return meal;

        const updated = {
  ...meal,
  ...(patch.hasOwnProperty("mealName")
    ? { mealName: patch.mealName }
    : {}),
};

        const filteredTargets = Object.fromEntries(
          Object.entries(patch).filter(
            ([key, value]) =>
              EQUIVALENT_KEYS.includes(key) &&
              Number.isFinite(value)
          )
        );

        if (Object.keys(filteredTargets).length > 0) {
          updated.targetEquivalents = {
            ...meal.targetEquivalents,
            ...filteredTargets,
          };
        }

        return updated;
      });

    setDrafts((d) => ({
      ...d,
      mealDistribution: { meals: nextMeals },
    }));

    rebuild(nextMeals);
  }

  /* ---------- effects ---------- */

  useEffect(() => {
    setLocalError("");
  }, [drafts.mealDistribution]);

  /* ---------- guards ---------- */

  if (!totalEquivalents) {
    return (
      <Card>
        <p className="text-sm text-gray-500">
          Define primero los equivalentes del plan.
        </p>
      </Card>
    );
  }

  /* ---------- render ---------- */

  return (
    <div className="space-y-6">
      {/* ---------- Reference ---------- */}
      <EquivalentsReferenceCard
        totalEquivalents={totalEquivalents}
        meals={drafts.mealDistribution?.meals ?? []}
      />

      {/* ---------- Meals ---------- */}
      <Card>
        <SectionTitle
          title="Distribución por comidas"
          subtitle="Define el objetivo de equivalentes por cada comida"
        />

        <div className="flex justify-end mb-4">
          <Button onClick={addMeal}>
            Añadir comida
          </Button>
        </div>

        <div className="space-y-6">
          {drafts.mealDistribution?.meals?.map(
            (meal) => (
              <MealCard
                key={meal.mealId}
                meal={meal}
                onChange={updateMeal}
                onRemove={removeMeal}
              />
            )
          )}
        </div>

        {localError && (
          <div className="mt-4">
            <InlineError message={localError} />
          </div>
        )}

        {error && (
          <div className="mt-4">
            <InlineError message={error} />
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- MealCard ---------- */

function MealCard({ meal, onChange, onRemove }) {
  function updateGroup(group, value) {
    onChange(meal.mealId, {
      [group]: value,
    });
  }

  return (
    <div className="border rounded-lg p-4 space-y-4">
      <div className="flex justify-between items-center">
        <input
          className="font-medium text-sm border-b outline-none"
          value={meal.mealName}
          onChange={(e) =>
            onChange(meal.mealId, {
              mealName: e.target.value,
            })
          }
        />
        <Button
          variant="ghost"
          onClick={() => onRemove(meal.mealId)}
        >
          ✕
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Vegetales">
          <NumberInput
            value={meal.targetEquivalents?.vegetables ?? ""}
            onChange={(v) =>
              updateGroup("vegetables", v)
            }
          />
        </Field>

        <Field label="Frutas">
          <NumberInput
            value={meal.targetEquivalents?.fruits ?? ""}
            onChange={(v) =>
              updateGroup("fruits", v)
            }
          />
        </Field>

        <Field label="Cereales sin grasa">
          <NumberInput
            value={
              meal.targetEquivalents
                ?.cerealsWithoutFat ?? ""
            }
            onChange={(v) =>
              updateGroup(
                "cerealsWithoutFat",
                v
              )
            }
          />
        </Field>

        <Field label="Proteína animal">
          <NumberInput
            value={
              meal.targetEquivalents
                ?.animalProtein ?? ""
            }
            onChange={(v) =>
              updateGroup(
                "animalProtein",
                v
              )
            }
          />
        </Field>

        <Field label="Grasas sin proteína">
          <NumberInput
            value={
              meal.targetEquivalents
                ?.fatsWithoutProtein ?? ""
            }
            onChange={(v) =>
              updateGroup(
                "fatsWithoutProtein",
                v
              )
            }
          />
        </Field>

        <Field label="Grasas con proteína">
          <NumberInput
            value={
              meal.targetEquivalents
                ?.fatsWithProtein ?? ""
            }
            onChange={(v) =>
              updateGroup(
                "fatsWithProtein",
                v
              )
            }
          />
        </Field>
      </div>
    </div>
  );
}
