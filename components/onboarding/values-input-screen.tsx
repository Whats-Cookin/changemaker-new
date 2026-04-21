"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatBubble } from "./chat-bubble";
import { ValueChip } from "./value-chip";
import { StepIndicator } from "./step-indicator";
import type { CoreValue } from "@/lib/types";
import { Plus, X } from "lucide-react";

const SUGGESTED_VALUES: CoreValue[] = [
  { id: "community", label: "Community" },
  { id: "hope", label: "Hope" },
  { id: "collaboration", label: "Collaboration" },
  { id: "transparency", label: "Transparency" },
  { id: "justice", label: "Justice" },
  { id: "empowerment", label: "Empowerment" },
  { id: "integrity", label: "Integrity" },
  { id: "compassion", label: "Compassion" },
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
  const [showEdit, setShowEdit] = useState(
    !!(initialValues && initialValues.length > 0),
  );

  function toggleValue(value: CoreValue) {
    setSelected((prev) =>
      prev.some((v) => v.id === value.id)
        ? prev.filter((v) => v.id !== value.id)
        : [...prev, value],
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
            Let&apos;s discover your core values — the principles that guide
            everything you do. Pick the ones that resonate most, or add your own.
            Aim for 3–5 values.
          </p>
        </ChatBubble>

        {!showEdit ? (
          <>
            <ChatBubble role="ai">
              <div className="space-y-3">
                <p>Here are some values common among changemakers:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_VALUES.map((value) => {
                    const isSelected = selected.some(
                      (v) => v.id === value.id,
                    );
                    return (
                      <button
                        key={value.id}
                        onClick={() => toggleValue(value)}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                          isSelected
                            ? "bg-changemaker text-changemaker-foreground"
                            : "bg-background text-foreground border border-border hover:bg-muted"
                        }`}
                      >
                        {value.label}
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
                <p className="text-sm font-medium mb-2">
                  Your selected values ({selected.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.map((v) => (
                    <span
                      key={v.id}
                      className="inline-flex items-center gap-1 rounded-full bg-changemaker text-changemaker-foreground px-3 py-1 text-sm font-medium"
                    >
                      {v.label}
                      <button
                        onClick={() => removeValue(v.id)}
                        className="hover:bg-changemaker-foreground/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <ChatBubble role="ai">
              <div className="space-y-3">
                <p>Your current values:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_VALUES.map((value) => {
                    const isSelected = selected.some(
                      (v) => v.id === value.id,
                    );
                    return (
                      <button
                        key={value.id}
                        onClick={() => toggleValue(value)}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                          isSelected
                            ? "bg-changemaker text-changemaker-foreground"
                            : "bg-background text-foreground border border-border hover:bg-muted"
                        }`}
                      >
                        {value.label}
                      </button>
                    );
                  })}
                </div>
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
                <p className="text-sm font-medium mb-2">
                  Selected ({selected.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.map((v) => (
                    <span
                      key={v.id}
                      className="inline-flex items-center gap-1 rounded-full bg-changemaker text-changemaker-foreground px-3 py-1 text-sm font-medium"
                    >
                      {v.label}
                      <button
                        onClick={() => removeValue(v.id)}
                        className="hover:bg-changemaker-foreground/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={() => onNext(selected)}
          disabled={selected.length === 0}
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
