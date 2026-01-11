import StepPatient from "../steps/StepPatient";
import StepEnergy from "../steps/StepEnergy";
import StepPlanCalories from "../steps/StepPlanCalories";
import StepMacros from "../steps/StepMacros";
import StepEquivalents from "../steps/StepEquivalents";
import StepMealDistribution from "../steps/StepMealDistribution";
import StepRecipes from "../steps/StepRecipes";
import StepReviewAndBuild from "../steps/StepReviewAndBuild";

export default function WizardStepRenderer({
  step,
  drafts,
  setDrafts,
  domain,
  setDomain,
  safeRun,
  setCurrentStep,
  error,
}) {
  const commonProps = {
    drafts,
    setDrafts,
    domain,
    setDomain,
    safeRun,
    error,
  };

  switch (step) {
    case 0:
      return <StepPatient {...commonProps} />;

    case 1:
      return <StepEnergy {...commonProps} />;

    case 2:
      return <StepPlanCalories {...commonProps} />;

    case 3:
      return <StepMacros {...commonProps} />;

    case 4:
      return <StepEquivalents {...commonProps} />;

    case 5:
      return <StepMealDistribution {...commonProps} />;

    case 6:
      return <StepRecipes {...commonProps} />;

    case 7:
      return <StepReviewAndBuild {...commonProps} />;

    default:
      return null;
  }
}
