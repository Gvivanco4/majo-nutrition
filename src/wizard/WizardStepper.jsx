import { WIZARD_STEPS } from "./stepsConfig";

export default function WizardStepper({ currentStep }) {
  return (
    <div className="mb-8">
      <ol className="flex items-center gap-4">
        {WIZARD_STEPS.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <li key={step.id} className="flex items-center gap-4">
              {/* Circle */}
              <div
                className={`
                  flex items-center justify-center
                  w-8 h-8 rounded-full text-sm font-medium
                  ${
                    isCompleted
                      ? "bg-blue-600 text-white"
                      : isCurrent
                      ? "border-2 border-blue-600 text-blue-600"
                      : "border border-gray-300 text-gray-400"
                  }
                `}
              >
                {index + 1}
              </div>

              {/* Label */}
              <span
                className={`
                  text-sm whitespace-nowrap
                  ${
                    isCurrent
                      ? "text-blue-600 font-medium"
                      : isCompleted
                      ? "text-gray-700"
                      : "text-gray-400"
                  }
                `}
              >
                {step.label}
              </span>

              {/* Divider */}
              {index < WIZARD_STEPS.length - 1 && (
                <div className="w-8 h-px bg-gray-300" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
