"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatBubble } from "./chat-bubble";
import { StepIndicator } from "./step-indicator";
import { ValueChip } from "./value-chip";
import type { CoreValue, VisionStory } from "@/lib/types";

interface VisionStoryScreenProps {
  values: CoreValue[];
  initialVision?: string;
  onNext: (vision: VisionStory) => void;
  onBack: () => void;
}

export function VisionStoryScreen({
  values,
  initialVision,
  onNext,
  onBack,
}: VisionStoryScreenProps) {
  const [text, setText] = useState(initialVision ?? "");
  const valueList = values.map((v) => v.label).join(", ");
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-2xl flex-col px-4 py-8">
      <StepIndicator currentStep="vision" />

      <div className="mt-8 flex-1 space-y-4">
        <ChatBubble role="ai">
          <div className="space-y-2">
            <p>
              Your values — {valueList} — tell me a lot about what drives you.
              Now let&apos;s shape your <strong>vision story</strong>.
            </p>
            <p>
              A vision story describes the future you want to help create. It&apos;s
              not a mission statement — it&apos;s a narrative. Picture the world as
              it should be, and write it as if it&apos;s already happening.
            </p>
          </div>
        </ChatBubble>

        <div className="space-y-2 px-1">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {values.map((v) => (
              <ValueChip key={v.id} label={v.label} className="text-xs" />
            ))}
          </div>
          <Textarea
            className="min-h-[140px] resize-none text-base leading-relaxed"
            placeholder="I see a world where..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="text-xs text-muted-foreground text-right">
            {wordCount} word{wordCount !== 1 ? "s" : ""}
            {wordCount > 0 && wordCount < 20 && " — try to write at least 20 words"}
          </p>
        </div>

        {wordCount >= 20 && (
          <ChatBubble role="ai">
            <p>
              That&apos;s a powerful vision. I can see how your values of{" "}
              {valueList} come through. This foundation will guide every piece of
              content you create — keeping you aligned and intentional.
            </p>
          </ChatBubble>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={() => onNext({ text })}
          disabled={wordCount < 10}
          className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90"
        >
          {wordCount >= 10 ? "Review my foundation" : "Write at least 10 words"}
        </Button>
      </div>
    </div>
  );
}
