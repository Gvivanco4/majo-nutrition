import Button from "../ui/Button";

export default function WizardNav({
  currentStep,
  setCurrentStep,
  domain,
}) {
  const isFirst = currentStep === 0;
  const isLast = currentStep === 7;

  function canGoNext() {
    switch (currentStep) {
      case 0:
        return !!domain.patient;
      case 1:
        return !!domain.energy;
      case 2:
        return !!domain.plan;
      case 3:
        return !!domain.macros;
      case 4:
        return !!domain.equivalents;
      case 5:
        return !!domain.mealDistribution;
      case 6:
        return true; // recetas es opcional
      case 7:
        return false;
      default:
        return false;
    }
  }

  return (
    <div className="flex justify-between mt-6">
      <Button
        variant="secondary"
        disabled={isFirst}
        onClick={() =>
          setCurrentStep((s) => s - 1)
        }
      >
        Anterior
      </Button>

      {!isLast && (
        <Button
          disabled={!canGoNext()}
          onClick={() =>
            setCurrentStep((s) => s + 1)
          }
        >
          Continuar
        </Button>
      )}
    </div>
  );
}
