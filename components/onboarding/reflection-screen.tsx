"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatBubble } from "./chat-bubble";
import { StepIndicator } from "./step-indicator";
import { ValueChip } from "./value-chip";
import type { CoreValue } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ReflectionScreenProps {
  values: CoreValue[];
  onNext: (values: CoreValue[]) => void;
  onBack: () => void;
}

export function ReflectionScreen({
  values,
  onNext,
  onBack,
}: ReflectionScreenProps) {
  const [primaryId, setPrimaryId] = useState<string | null>(
    values.find((v) => v.description)?.id ?? null,
  );
  const [reflection, setReflection] = useState(
    values.find((v) => v.description)?.description ?? "",
  );

  const primaryValue = values.find((v) => v.id === primaryId);
  const wordCount = reflection.trim()
    ? reflection.trim().split(/\s+/).length
    : 0;

  function handleNext() {
    const updated = values.map((v) =>
      v.id === primaryId ? { ...v, description: reflection.trim() || undefined } : v,
    );
    onNext(updated);
  }

  function handleSkip() {
    onNext(values);
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-2xl flex-col px-4 py-8">
      <StepIndicator currentStep="reflection" />

      <div className="mt-8 flex-1 space-y-4">
        <ChatBubble role="ai">
          <div className="space-y-2">
            <p>
              Great choices. Now let&apos;s go a little deeper.
            </p>
            <p>
              Which of these values feels most central to who you are? Tap the
              one that comes to mind first &mdash; there&apos;s no wrong answer.
            </p>
          </div>
        </ChatBubble>

        <div className="flex flex-wrap gap-2 px-1">
          {values.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setPrimaryId(v.id);
                if (v.id !== primaryId) setReflection("");
              }}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                v.id === primaryId
                  ? "bg-changemaker text-changemaker-foreground ring-2 ring-changemaker ring-offset-2"
                  : "border border-border bg-background text-foreground hover:bg-muted",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>

        {primaryValue && (
          <>
            <ChatBubble role="ai">
              <p>
                <strong>{primaryValue.label}</strong> &mdash; tell me more.
                What does {primaryValue.label.toLowerCase()} look like in
                action for you? A sentence or two is enough.
              </p>
            </ChatBubble>

            <div className="space-y-2 px-1">
              <Textarea
                className="min-h-[100px] resize-none text-base leading-relaxed"
                placeholder={`${primaryValue.label} means...`}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
              />
              <p className="text-right text-xs text-muted-foreground">
                {wordCount} word{wordCount !== 1 ? "s" : ""}
                {wordCount > 0 && wordCount < 10 && " \u2014 a few more words will help"}
              </p>
            </div>

            {wordCount >= 10 && (
              <ChatBubble role="ai">
                <p>
                  That&apos;s the kind of clarity that makes great content.
                  When your audience reads your posts, they&apos;ll feel this
                  conviction. Let&apos;s keep going.
                </p>
              </ChatBubble>
            )}
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={handleSkip} className="text-muted-foreground">
            Skip for now
          </Button>
          <Button
            onClick={handleNext}
            disabled={!primaryId || wordCount < 5}
            className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90"
          >
            {primaryId && wordCount >= 5
              ? "Continue to vision"
              : "Select a value and reflect"}
          </Button>
        </div>
      </div>
    </div>
  );
}
