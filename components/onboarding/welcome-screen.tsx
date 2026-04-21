import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface WelcomeScreenProps {
  onNext: () => void;
}

export function WelcomeScreen({ onNext }: WelcomeScreenProps) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <div className="bg-changemaker-light mx-auto flex h-16 w-16 items-center justify-center rounded-full">
          <Sparkles className="text-changemaker h-8 w-8" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Let&apos;s discover what drives you
        </h1>

        <p className="text-muted-foreground leading-relaxed">
          Before we start planning your content, we&apos;ll spend about 5
          minutes uncovering your core values and vision. This foundation will
          guide every piece of content you create.
        </p>

        <Button
          onClick={onNext}
          size="lg"
          className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90 mt-4 px-8"
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}
