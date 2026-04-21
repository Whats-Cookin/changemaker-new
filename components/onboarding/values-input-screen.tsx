"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatBubble } from "./chat-bubble";
import { StepIndicator } from "./step-indicator";
import type { CoreValue } from "@/lib/types";
import { Plus, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuggestedValue {
  id: string;
  label: string;
  description: string;
}

const SUGGESTED_VALUES: SuggestedValue[] = [
  {
    id: "community",
    label: "Community",
    description: "Building strength through connection and belonging",
  },
  {
    id: "hope",
    label: "Hope",
    description: "Believing change is possible and acting on that belief",
  },
  {
    id: "collaboration",
    label: "Collaboration",
    description: "Achieving more together than any of us can alone",
  },
  {
    id: "transparency",
    label: "Transparency",
    description: "Creating trust through openness and honesty",
  },
  {
    id: "justice",
    label: "Justice",
    description: "Ensuring fairness and equal access for all",
  },
  {
    id: "empowerment",
    label: "Empowerment",
    description: "Helping people claim their own power and voice",
  },
  {
    id: "integrity",
    label: "Integrity",
    description: "Aligning actions with values, always",
  },
  {
    id: "compassion",
    label: "Compassion",
    description: "Leading with empathy and genuine care",
  },
];

interface ValuesInputScreenProps {
  initialValues?: CoreValue[];
  onNext: (values: CoreValue[]) => void;
  onBack: () => void;
}

export function ValuesInputScreen({
  initialValues,
  onNext,
  onBack,
}: ValuesInputScreenProps) {
  const [selected, setSelected] = useState<CoreValue[]>(initialValues ?? []);
  const [customValue, setCustomValue] = useState("");

  const isEditing = !!(initialValues && initialValues.length > 0);

  function toggleValue(value: SuggestedValue) {
    setSelected((prev) =>
      prev.some((v) => v.id === value.id)
        ? prev.filter((v) => v.id !== value.id)
        : [...prev, { id: value.id, label: value.label }],
    );
  }

  function addCustom() {
    const trimmed = customValue.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/\s+/g, "-");
    if (selected.some((v) => v.id === id)) return;
    setSelected((prev) => [...prev, { id, label: trimmed }]);
    setCustomValue("");
  }

  function removeValue(id: string) {
    setSelected((prev) => prev.filter((v) => v.id !== id));
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-2xl flex-col px-4 py-8">
      <StepIndicator currentStep="values" />

      <div className="mt-8 flex-1 space-y-4">
        <ChatBubble role="ai">
          <p>
            {isEditing
              ? "Let\u2019s revisit your core values. Change anything that doesn\u2019t feel right."
              : "Let\u2019s discover your core values \u2014 the principles that guide everything you do. Pick the ones that resonate most, or add your own. Aim for 3\u20135 values."}
          </p>
        </ChatBubble>

        <ChatBubble role="ai">
          <div className="space-y-3">
            <p>
              {isEditing
                ? "Your current values and other options:"
                : "Here are values common among changemakers:"}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTED_VALUES.map((value) => {
                const isSelected = selected.some((v) => v.id === value.id);
                return (
                  <button
                    key={value.id}
                    onClick={() => toggleValue(value)}
                    className={cn(
                      "relative flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors",
                      isSelected
                        ? "border-changemaker bg-changemaker/10"
                        : "border-border bg-background hover:bg-muted",
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          isSelected
                            ? "text-changemaker"
                            : "text-foreground",
                        )}
                      >
                        {value.label}
                      </span>
                      {isSelected && (
                        <Check className="text-changemaker h-4 w-4 shrink-0" />
                      )}
                    </div>
                    <span className="text-muted-foreground mt-0.5 text-xs leading-snug">
                      {value.description}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-muted-foreground pt-1 text-xs">
              Tap to select. You can also add your own below.
            </p>
          </div>
        </ChatBubble>

        <div className="flex gap-2 px-1">
          <Input
            placeholder="Add a custom value..."
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustom()}
            className="flex-1"
          />
          <Button
            variant="outline"
            size="icon"
            onClick={addCustom}
            disabled={!customValue.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {selected.length > 0 && (
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="mb-2 text-sm font-medium">
              Your selected values ({selected.length}):
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.map((v) => (
                <span
                  key={v.id}
                  className="inline-flex items-center gap-1 rounded-full bg-changemaker px-3 py-1 text-sm font-medium text-changemaker-foreground"
                >
                  {v.label}
                  <button
                    onClick={() => removeValue(v.id)}
                    className="rounded-full p-0.5 hover:bg-changemaker-foreground/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={() => onNext(selected)}
          disabled={selected.length < 3}
          className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90"
        >
          {selected.length >= 3
            ? "Continue with these values"
            : `Select at least 3 values (${selected.length}/3)`}
        </Button>
      </div>
    </div>
  );
}
