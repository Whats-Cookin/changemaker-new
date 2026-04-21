"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ValueChip } from "@/components/onboarding/value-chip";
import type { Platform, PostStatus } from "@/lib/types";
import { PLATFORM_LIMITS, PLATFORM_LABELS } from "@/lib/types";
import {
  Sparkles,
  Send,
  Save,
  Instagram,
  Twitter,
  Linkedin,
  Facebook,
  Loader2,
  CalendarDays,
} from "lucide-react";

const PLATFORM_ICONS: Record<Platform, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  x: Twitter,
  linkedin: Linkedin,
  facebook: Facebook,
};

function generateSuggestions(
  values: string[],
  topic: string,
): { text: string; platform: Platform }[] {
  const valueStr = values.join(" and ");
  return [
    {
      platform: "linkedin",
      text: `${topic ? topic + ": " : ""}As someone driven by ${valueStr}, I've seen firsthand how intentional action creates lasting change. Today I want to share three principles that guide our approach to community building.\n\nWhat values guide your work? Share in the comments.`,
    },
    {
      platform: "instagram",
      text: `${topic ? topic + " " : ""}${valueStr} aren't just words on a wall — they're the compass for everything we create. When your content aligns with your values, it resonates deeper. What's your north star? ✨\n\n#Changemaker #Values #SocialImpact #ContentWithPurpose`,
    },
    {
      platform: "x",
      text: `Content that doesn't align with your values is just noise. ${valueStr} — that's what makes the difference between posting and making an impact.`,
    },
  ];
}

export default function ComposerPage() {
  const { profile, addPost } = useDemo();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([
    "linkedin",
  ]);
  const [activePlatform, setActivePlatform] = useState<Platform>("linkedin");
  const [showAI, setShowAI] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<
    { text: string; platform: Platform }[]
  >([]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [saved, setSaved] = useState(false);

  const charLimit = PLATFORM_LIMITS[activePlatform];
  const charCount = content.length;
  const overLimit = charCount > charLimit;

  function togglePlatform(p: Platform) {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  function handleAISuggest() {
    setAiLoading(true);
    setShowAI(true);
    // Simulate AI response
    setTimeout(() => {
      const vals = profile.values.map((v) => v.label);
      setSuggestions(generateSuggestions(vals.length > 0 ? vals : ["impact", "integrity"], title));
      setAiLoading(false);
    }, 1500);
  }

  function useSuggestion(text: string) {
    setContent(text);
    setShowAI(false);
  }

  function handleSave(status: PostStatus) {
    if (!title.trim() || !content.trim()) return;
    addPost({
      title: title.trim(),
      content: content.trim(),
      platformVariants: [],
      platforms: selectedPlatforms,
      status,
      scheduledAt: scheduleDate || null,
      alignmentScore: Math.floor(Math.random() * 20) + 75,
    });
    setSaved(true);
    setTimeout(() => {
      setTitle("");
      setContent("");
      setScheduleDate("");
      setSaved(false);
    }, 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Post Composer</h1>
        <p className="mt-1 text-muted-foreground">
          Create values-aligned content for your audience.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main editor */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Input
                placeholder="Post title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-medium border-0 px-0 shadow-none focus-visible:ring-0"
              />

              {/* Platform selector */}
              <div className="flex flex-wrap gap-2">
                {(
                  Object.entries(PLATFORM_LABELS) as [Platform, string][]
                ).map(([key, label]) => {
                  const Icon = PLATFORM_ICONS[key];
                  const isSelected = selectedPlatforms.includes(key);
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        togglePlatform(key);
                        if (!isSelected) setActivePlatform(key);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        isSelected
                          ? "border-changemaker bg-changemaker-light text-changemaker"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Platform tabs */}
              {selectedPlatforms.length > 1 && (
                <div className="flex gap-1 border-b">
                  {selectedPlatforms.map((p) => (
                    <button
                      key={p}
                      onClick={() => setActivePlatform(p)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                        activePlatform === p
                          ? "border-b-2 border-changemaker text-changemaker"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {PLATFORM_LABELS[p]}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1">
                <Textarea
                  placeholder="Write your post content..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[200px] resize-none text-base leading-relaxed"
                />
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    {PLATFORM_LABELS[activePlatform]}
                  </span>
                  <span
                    className={
                      overLimit
                        ? "text-red-500 font-medium"
                        : "text-muted-foreground"
                    }
                  >
                    {charCount}/{charLimit}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-auto"
                />
                <span className="text-xs text-muted-foreground">
                  Schedule date (optional)
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => handleSave("draft")}
              disabled={!title.trim() || !content.trim() || saved}
              className="gap-1.5"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </Button>
            <Button
              onClick={() => handleSave("review")}
              disabled={!title.trim() || !content.trim() || overLimit || saved}
              className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90 gap-1.5"
            >
              <Send className="h-4 w-4" />
              Submit for Review
            </Button>
            {saved && (
              <span className="text-sm text-green-600 font-medium">
                Post saved!
              </span>
            )}
          </div>
        </div>

        {/* AI Sidebar */}
        <div className="space-y-4">
          {profile.onboardingComplete && profile.values.length > 0 && (
            <Card className="border-changemaker/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Your Values</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {profile.values.map((v) => (
                    <ValueChip
                      key={v.id}
                      label={v.label}
                      className="text-xs"
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-changemaker-accent" />
                AI Content Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Generate values-aligned content suggestions based on your core
                values and vision story.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5"
                onClick={handleAISuggest}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {aiLoading ? "Generating..." : "Generate Suggestions"}
              </Button>

              {showAI && !aiLoading && suggestions.length > 0 && (
                <div className="space-y-3 pt-2">
                  {suggestions.map((s, i) => (
                    <div key={i} className="space-y-1.5 rounded-lg border p-3">
                      <Badge variant="secondary" className="text-[10px]">
                        {PLATFORM_LABELS[s.platform]}
                      </Badge>
                      <p className="text-xs leading-relaxed whitespace-pre-line">
                        {s.text}
                      </p>
                      <Button
                        variant="ghost"
                        size="xs"
                        className="text-changemaker"
                        onClick={() => useSuggestion(s.text)}
                      >
                        Use this
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
