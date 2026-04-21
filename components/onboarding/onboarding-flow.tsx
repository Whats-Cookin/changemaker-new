"use client";

import { useState } from "react";
import type { OnboardingStep, CoreValue, VisionStory } from "@/lib/types";
import { WelcomeScreen } from "./welcome-screen";
import { ValuesInputScreen } from "./values-input-screen";
import { ReflectionScreen } from "./reflection-screen";
import { VisionStoryScreen } from "./vision-story-screen";
import { SummaryScreen } from "./summary-screen";

export function OnboardingFlow() {
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [values, setValues] = useState<CoreValue[]>([]);
  const [vision, setVision] = useState<VisionStory>({ text: "" });

  switch (step) {
    case "welcome":
      return <WelcomeScreen onNext={() => setStep("values")} />;

    case "values":
      return (
        <ValuesInputScreen
          initialValues={values.length > 0 ? values : undefined}
          onNext={(v) => {
            setValues(v);
            setStep("reflection");
          }}
          onBack={() => setStep("welcome")}
        />
      );

    case "reflection":
      return (
        <ReflectionScreen
          values={values}
          onNext={(updatedValues) => {
            setValues(updatedValues);
            setStep("vision");
          }}
          onBack={() => setStep("values")}
        />
      );

    case "vision":
      return (
        <VisionStoryScreen
          values={values}
          initialVision={vision.text || undefined}
          onNext={(v) => {
            setVision(v);
            setStep("summary");
          }}
          onBack={() => setStep("reflection")}
        />
      );

    case "summary":
      return (
        <SummaryScreen
          values={values}
          vision={vision}
          onEditValues={() => setStep("values")}
          onEditVision={() => setStep("vision")}
        />
      );
  }
}
