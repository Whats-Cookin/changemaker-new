"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StepIndicator } from "./step-indicator";
import { ValueChip } from "./value-chip";
import { useDemo } from "@/lib/demo-data";
import type { CoreValue, VisionStory } from "@/lib/types";
import { Pencil, PartyPopper } from "lucide-react";

interface SummaryScreenProps {
  values: CoreValue[];
  vision: VisionStory;
  onEditValues: () => void;
  onEditVision: () => void;
}

export function SummaryScreen({
  values,
  vision,
  onEditValues,
  onEditVision,
}: SummaryScreenProps) {
  const router = useRouter();
  const { saveOnboarding } = useDemo();

  function handleComplete() {
    saveOnboarding(values, vision);
    router.push("/");
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-2xl flex-col px-4 py-8">
      <StepIndicator currentStep="summary" />

      <div className="mt-8 flex-1 space-y-6">
        <div className="text-center space-y-2">
          <div className="bg-changemaker-light mx-auto flex h-12 w-12 items-center justify-center rounded-full">
            <PartyPopper className="text-changemaker h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Here&apos;s your foundation
          </h2>
          <p className="text-muted-foreground">
            These values and vision will guide every piece of content you create.
          </p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Your Core Values</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEditValues}
              className="text-changemaker gap-1.5"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => (
                <ValueChip key={value.id} label={value.label} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Your Vision Story</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEditVision}
              className="text-changemaker gap-1.5"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed italic">
              &ldquo;{vision.text}&rdquo;
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex justify-center border-t pt-6">
        <Button
          size="lg"
          onClick={handleComplete}
          className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90 px-8"
        >
          Start planning content
        </Button>
      </div>
    </div>
  );
}
