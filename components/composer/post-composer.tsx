"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PLATFORM_LIMITS, PLATFORM_LABELS } from "@/lib/types";
import type { Platform, PlatformVariant } from "@/lib/types";
import {
  Instagram,
  Twitter,
  Linkedin,
  Facebook,
  Save,
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

const PLATFORM_ICONS: Record<Platform, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  x: Twitter,
  linkedin: Linkedin,
  facebook: Facebook,
};

const ALL_PLATFORMS: Platform[] = ["instagram", "x", "linkedin", "facebook"];

const baseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Base content is required"),
  scheduledAt: z.string().optional(),
});

const platformOverrideSchema = z.object({
  content: z.string().max(63206, "Content exceeds maximum length"),
});

type BaseFormData = z.infer<typeof baseSchema>;
type OverrideFormData = z.infer<typeof platformOverrideSchema>;

interface PlatformState {
  content: string;
  isOverLimit: boolean;
  charCount: number;
  limit: number;
}

const EMPTY_PLATFORM_STATE = (limit: number): PlatformState => ({
  content: "",
  isOverLimit: false,
  charCount: 0,
  limit,
});

interface PostComposerProps {
  /** The user's organisation ID (required for the API call) */
  organisationId: string;
  /** Callback fired after a post is successfully saved */
  onSaved?: (postId: string) => void;
}

export function PostComposer({ organisationId, onSaved }: PostComposerProps) {
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(["linkedin"]);
  const [activePlatform, setActivePlatform] = useState<Platform>("linkedin");
  const [platformStates, setPlatformStates] = useState<Record<Platform, PlatformState>>(() => ({
    instagram: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.instagram),
    x: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.x),
    linkedin: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.linkedin),
    facebook: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.facebook),
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  // Base form — shared title + base content
  const baseForm = useForm<BaseFormData>({
    resolver: zodResolver(baseSchema),
    defaultValues: { title: "", content: "", scheduledAt: "" },
    mode: "onTouched",
  });

  // Per-platform override form (reused for each platform tab)
  const overrideForm = useForm<OverrideFormData>({
    resolver: zodResolver(platformOverrideSchema),
    defaultValues: { content: "" },
    mode: "onTouched",
  });

  function togglePlatform(p: Platform) {
    setSelectedPlatforms((prev) => {
      const next = prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p];
      if (!next.includes(activePlatform)) {
        setActivePlatform(next[0] ?? "linkedin");
      }
      return next;
    });
  }

  function handleOverrideChange(p: Platform, value: string) {
    const limit = PLATFORM_LIMITS[p];
    setPlatformStates((prev) => ({
      ...prev,
      [p]: {
        content: value,
        charCount: value.length,
        isOverLimit: value.length > limit,
        limit,
      },
    }));
  }

  async function handleSubmit(saveAsStatus: "DRAFT" | "REVIEW") {
    const baseValid = await baseForm.trigger();
    if (!baseValid) return;

    // Check no platform is over limit
    const overLimit = Object.values(platformStates).some((s) => s.isOverLimit);
    if (overLimit) {
      toast.error("Content exceeds the character limit on one or more platforms");
      return;
    }

    const { title, content, scheduledAt } = baseForm.getValues();

    // Build platformVariants: only include platforms that have an override different from base
    const platformVariants: PlatformVariant[] = selectedPlatforms
      .map((p) => {
        const state = platformStates[p];
        // If no override set, skip
        if (!state.content.trim()) return null;
        // If override matches base content exactly, skip
        if (state.content.trim() === content.trim()) return null;
        return { platform: p, content: state.content.trim() };
      })
      .filter((v): v is PlatformVariant => v !== null);

    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          platforms: selectedPlatforms.map((p) => p.toUpperCase()),
          platformVariants,
          scheduledAt: scheduledAt || null,
          status: saveAsStatus,
          organisationId,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        toast.error(err.error ?? "Failed to save post");
        setSubmitStatus("error");
        return;
      }

      const post = await res.json();
      toast.success(saveAsStatus === "DRAFT" ? "Draft saved" : "Submitted for review");
      setSubmitStatus("success");
      baseForm.reset();
      overrideForm.reset();
      setPlatformStates({
        instagram: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.instagram),
        x: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.x),
        linkedin: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.linkedin),
        facebook: EMPTY_PLATFORM_STATE(PLATFORM_LIMITS.facebook),
      });
      setSelectedPlatforms(["linkedin"]);
      setActivePlatform("linkedin");
      onSaved?.(post.id);
    } catch {
      toast.error("Network error — please try again");
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  const activeState = platformStates[activePlatform];
  const baseContent = baseForm.watch("content");
  const activeCharCount = activeState.charCount || baseContent.length;
  const activeIsOverLimit = activeState.isOverLimit || (activeState.charCount === 0 && baseContent.length > activeState.limit);

  // Determine the text to show in the active tab
  const activeText = activeState.charCount > 0 ? activeState.content : baseContent;
  const displayCharCount = activeState.charCount > 0 ? activeState.charCount : baseContent.length;
  const displayIsOverLimit = activeState.isOverLimit || (activeState.charCount === 0 && baseContent.length > activeState.limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Multi-Platform Post</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Base content form */}
        <Form {...baseForm}>
          <div className="space-y-4">
            <FormField
              control={baseForm.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Post title..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={baseForm.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write the shared base content here..."
                      className="min-h-[120px] resize-none"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        // Sync base content to active platform state if no override set
                        if (platformStates[activePlatform].charCount === 0) {
                          handleOverrideChange(activePlatform, e.target.value);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={baseForm.control}
              name="scheduledAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Schedule Date (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} className="w-auto" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </Form>

        {/* Platform selector */}
        <div className="space-y-2">
          <span className="text-sm font-medium">Target Platforms</span>
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map((p) => {
              const Icon = PLATFORM_ICONS[p];
              const isSelected = selectedPlatforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-changemaker bg-changemaker-light text-changemaker"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {PLATFORM_LABELS[p]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Platform tabs — only shown when multiple platforms selected */}
        {selectedPlatforms.length > 1 && (
          <Tabs value={activePlatform} onValueChange={(v) => setActivePlatform(v as Platform)}>
            <TabsList className="w-full justify-start">
              {selectedPlatforms.map((p) => {
                const Icon = PLATFORM_ICONS[p];
                return (
                  <TabsTrigger key={p} value={p} className="gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {PLATFORM_LABELS[p]}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {selectedPlatforms.map((p) => (
              <TabsContent key={p} value={p} className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Platform override for {PLATFORM_LABELS[p]}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      platformStates[p].isOverLimit ? "text-red-500" : "text-muted-foreground"
                    }`}
                  >
                    {platformStates[p].charCount}/{platformStates[p].limit}
                  </span>
                </div>
                <Form {...overrideForm}>
                  <FormField
                    control={overrideForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder={`Customise for ${PLATFORM_LABELS[p]} or leave blank to use base content...`}
                            className="min-h-[120px] resize-none"
                            value={platformStates[p].content}
                            onChange={(e) => {
                              field.onChange(e);
                              handleOverrideChange(p, e.target.value);
                            }}
                          />
                        </FormControl>
                        {platformStates[p].isOverLimit && (
                          <p className="text-xs text-red-500">
                            Exceeds {PLATFORM_LABELS[p]} limit of {PLATFORM_LIMITS[p].toLocaleString()} characters
                          </p>
                        )}
                      </FormItem>
                    )}
                  />
                </Form>
              </TabsContent>
            ))}
          </Tabs>
        )}

        {/* Single-platform character counter (no tabs needed) */}
        {selectedPlatforms.length === 1 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{PLATFORM_LABELS[activePlatform]}</span>
              <span className={displayIsOverLimit ? "text-red-500 font-medium" : "text-muted-foreground"}>
                {displayCharCount}/{activeState.limit.toLocaleString()}
              </span>
            </div>
            {displayIsOverLimit && (
              <p className="text-xs text-red-500">
                Exceeds {PLATFORM_LABELS[activePlatform]} limit of {activeState.limit.toLocaleString()} characters
              </p>
            )}
          </div>
        )}

        {/* Submit buttons */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={() => handleSubmit("DRAFT")}
            disabled={isSubmitting || submitStatus === "success"}
            className="gap-1.5"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Draft
          </Button>

          <Button
            onClick={() => handleSubmit("REVIEW")}
            disabled={isSubmitting || submitStatus === "success" || displayIsOverLimit}
            className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90 gap-1.5"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Submit for Review
          </Button>

          {submitStatus === "success" && (
            <span className="text-sm text-green-600 font-medium">Post saved!</span>
          )}
          {submitStatus === "error" && (
            <span className="flex items-center gap-1 text-sm text-red-500 font-medium">
              <AlertCircle className="h-4 w-4" />
              Failed to save
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
