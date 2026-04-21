"use client";

import Link from "next/link";
import { useDemo } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ValueChip } from "@/components/onboarding/value-chip";
import { RotateCcw, Pencil } from "lucide-react";

export default function SettingsPage() {
  const { profile, resetDemo } = useDemo();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your profile and content preferences.
        </p>
      </div>

      <div className="max-w-2xl space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Core Values</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-changemaker gap-1.5"
              asChild
            >
              <Link href="/onboarding">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {profile.values.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.values.map((v) => (
                  <ValueChip key={v.id} label={v.label} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No values set yet.{" "}
                <Link href="/onboarding" className="text-changemaker underline">
                  Complete onboarding
                </Link>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Vision Story</CardTitle>
          </CardHeader>
          <CardContent>
            {profile.vision.text ? (
              <p className="text-muted-foreground leading-relaxed italic">
                &ldquo;{profile.vision.text}&rdquo;
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No vision story set yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-lg">Demo Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Reset the demo to start fresh — clears onboarding data and
              restores sample posts.
            </p>
            <Button
              variant="outline"
              className="gap-1.5 text-destructive hover:bg-destructive/10"
              onClick={resetDemo}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
