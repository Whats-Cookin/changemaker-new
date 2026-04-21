import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingStep } from "@/lib/types";

const steps = [
  { key: "values" as const, label: "VALUES" },
  { key: "reflection" as const, label: "REFLECT" },
  { key: "vision" as const, label: "VISION" },
  { key: "summary" as const, label: "SUMMARY" },
];

const STEP_ORDER: OnboardingStep[] = [
  "welcome",
  "values",
  "reflection",
  "vision",
  "summary",
];

function getStepState(
  stepKey: OnboardingStep,
  currentStep: OnboardingStep,
): "completed" | "active" | "upcoming" {
  const currentIndex = STEP_ORDER.indexOf(currentStep);
  const stepIndex = STEP_ORDER.indexOf(stepKey);

  if (stepIndex < currentIndex) return "completed";
  if (stepIndex === currentIndex) return "active";
  return "upcoming";
}

interface StepIndicatorProps {
  currentStep: OnboardingStep;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((step, i) => {
        const state = getStepState(step.key, currentStep);
        return (
          <div key={step.key} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                  state === "completed" &&
                    "bg-changemaker text-changemaker-foreground",
                  state === "active" &&
                    "bg-changemaker text-changemaker-foreground",
                  state === "upcoming" &&
                    "bg-muted text-muted-foreground",
                )}
              >
                {state === "completed" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-semibold tracking-wide",
                  state === "active"
                    ? "text-foreground"
                    : state === "completed"
                      ? "text-changemaker"
                      : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-px w-8",
                  state === "completed"
                    ? "bg-changemaker"
                    : "bg-border",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
