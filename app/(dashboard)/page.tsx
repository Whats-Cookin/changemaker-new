"use client";

import Link from "next/link";
import { useDemo } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ValueChip } from "@/components/onboarding/value-chip";
import type { PostStatus } from "@/lib/types";
import {
  Calendar,
  PenSquare,
  TrendingUp,
  FileText,
  CheckCircle2,
  Clock,
  Send,
} from "lucide-react";

const STATUS_CONFIG: Record<
  PostStatus,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  draft: { label: "Drafts", color: "text-muted-foreground", icon: FileText },
  review: { label: "In Review", color: "text-amber-600", icon: Clock },
  approved: { label: "Approved", color: "text-blue-600", icon: CheckCircle2 },
  published: { label: "Published", color: "text-green-600", icon: Send },
  failed: { label: "Failed", color: "text-red-600", icon: FileText },
};

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 75
      ? "bg-green-100 text-green-700"
      : score >= 50
        ? "bg-amber-100 text-amber-700"
        : "bg-red-100 text-red-700";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${color}`}>
      {score}%
    </span>
  );
}

export default function DashboardPage() {
  const { profile, posts } = useDemo();

  const statusCounts = posts.reduce(
    (acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    },
    {} as Record<PostStatus, number>,
  );

  const upcoming = posts
    .filter((p) => p.status !== "published" && p.scheduledAt)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime(),
    )
    .slice(0, 5);

  const avgAlignment =
    posts.length > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.alignmentScore, 0) / posts.length,
        )
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Your content planner at a glance.
        </p>
      </div>

      {profile.onboardingComplete && profile.values.length > 0 && (
        <Card className="border-changemaker/30 bg-changemaker-light/50">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-changemaker">
                  Your Core Values
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.values.map((v) => (
                    <ValueChip key={v.id} label={v.label} />
                  ))}
                </div>
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-medium text-changemaker">
                  Vision Story
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed italic">
                  &ldquo;{profile.vision.text.slice(0, 120)}
                  {profile.vision.text.length > 120 ? "..." : ""}&rdquo;
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!profile.onboardingComplete && (
        <Card className="border-changemaker-accent/30 bg-changemaker-light/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  Complete your values & vision onboarding
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Define the foundation that will guide all your content.
                </p>
              </div>
              <Button asChild className="bg-changemaker-accent text-changemaker-accent-foreground hover:bg-changemaker-accent/90">
                <Link href="/onboarding">Get Started</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.entries(STATUS_CONFIG) as [PostStatus, typeof STATUS_CONFIG[PostStatus]][]).map(
          ([status, config]) => {
            const Icon = config.icon;
            return (
              <Card key={status}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {config.label}
                      </p>
                      <p className="text-2xl font-bold mt-1">
                        {statusCounts[status] || 0}
                      </p>
                    </div>
                    <Icon className={`h-8 w-8 ${config.color} opacity-60`} />
                  </div>
                </CardContent>
              </Card>
            );
          },
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Posts</CardTitle>
          </CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No upcoming posts scheduled.
              </p>
            ) : (
              <div className="space-y-3">
                {upcoming.map((post) => {
                  const statusConf = STATUS_CONFIG[post.status];
                  const StatusIcon = statusConf.icon;
                  return (
                    <div
                      key={post.id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <StatusIcon
                        className={`h-4 w-4 shrink-0 ${statusConf.color}`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {post.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {post.scheduledAt
                            ? new Date(post.scheduledAt).toLocaleDateString(
                                "en-US",
                                {
                                  weekday: "short",
                                  month: "short",
                                  day: "numeric",
                                },
                              )
                            : "Unscheduled"}{" "}
                          · {post.platforms.join(", ")}
                        </p>
                      </div>
                      <ScoreBadge score={post.alignmentScore} />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-changemaker-light">
                  <TrendingUp className="h-5 w-5 text-changemaker" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Avg Alignment
                  </p>
                  <p className="text-xl font-bold">{avgAlignment}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-3">
              <p className="text-sm font-medium">Quick Actions</p>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  asChild
                >
                  <Link href="/composer">
                    <PenSquare className="h-4 w-4" />
                    Create New Post
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  asChild
                >
                  <Link href="/calendar">
                    <Calendar className="h-4 w-4" />
                    View Calendar
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
