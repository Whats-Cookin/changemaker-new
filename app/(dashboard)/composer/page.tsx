"use client";

import { useEffect, useState } from "react";
import { ComposerPageClient } from "./composer-client";
import { Loader2 } from "lucide-react";

export default function ComposerPage() {
  const [organisationId, setOrganisationId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch the user's organisation from their session membership
    fetch("/api/users/me/membership")
      .then((r) => {
        if (!r.ok) return null;
        return r.json();
      })
      .then((data) => {
        if (data?.organisationId) {
          setOrganisationId(data.organisationId);
        }
      })
      .catch(() => null);
  }, []);

  if (!organisationId) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Loading composer...</span>
        </div>
      </div>
    );
  }

  return <ComposerPageClient organisationId={organisationId} />;
}
