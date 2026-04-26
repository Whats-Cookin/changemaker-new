"use client";

import { use } from "react";
import { PostComposer } from "@/components/composer/post-composer";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface ComposerPageClientProps {
  organisationId: string;
}

export function ComposerPageClient({ organisationId }: ComposerPageClientProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Post Composer</h1>
        <p className="mt-1 text-muted-foreground">
          Create values-aligned content for your audience.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PostComposer organisationId={organisationId} />
        </div>
      </div>
    </div>
  );
}
