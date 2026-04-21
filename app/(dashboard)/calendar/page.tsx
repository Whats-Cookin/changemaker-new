"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Post, PostStatus, Platform } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_DOT: Record<PostStatus, string> = {
  draft: "bg-gray-400",
  review: "bg-amber-500",
  approved: "bg-blue-500",
  published: "bg-green-500",
  failed: "bg-red-500",
};

const STATUS_BORDER: Record<PostStatus, string> = {
  draft: "border-l-gray-400",
  review: "border-l-amber-500",
  approved: "border-l-blue-500",
  published: "border-l-green-500",
  failed: "border-l-red-500",
};

const PLATFORM_ICON: Record<Platform, string> = {
  instagram: "IG",
  x: "X",
  linkedin: "LI",
  facebook: "FB",
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function isSameDay(dateStr: string, year: number, month: number, day: number) {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month &&
    d.getDate() === day
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <div
      className={`rounded border-l-2 ${STATUS_BORDER[post.status]} bg-background p-1.5 text-xs shadow-sm hover:shadow-md transition-shadow cursor-pointer`}
    >
      <p className="font-medium truncate">{post.title}</p>
      <div className="flex items-center gap-1 mt-0.5">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[post.status]}`}
        />
        <span className="text-muted-foreground">
          {post.platforms.map((p) => PLATFORM_ICON[p]).join(" · ")}
        </span>
        {post.alignmentScore > 0 && (
          <span
            className={`ml-auto text-[10px] font-semibold ${
              post.alignmentScore >= 75
                ? "text-green-600"
                : post.alignmentScore >= 50
                  ? "text-amber-600"
                  : "text-red-600"
            }`}
          >
            {post.alignmentScore}%
          </span>
        )}
      </div>
    </div>
  );
}

export default function CalendarPage() {
  const { posts } = useDemo();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const todayDate = now.getDate();
  const isCurrentMonth =
    now.getFullYear() === year && now.getMonth() === month;

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function postsForDay(day: number): Post[] {
    return posts.filter(
      (p) => p.scheduledAt && isSameDay(p.scheduledAt, year, month, day),
    );
  }

  const monthLabel = new Date(year, month).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Build grid cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Content Calendar</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-36 text-center">
            {monthLabel}
          </span>
          <Button variant="outline" size="icon-sm" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs">
        {(["draft", "review", "approved", "published"] as PostStatus[]).map(
          (s) => (
            <div key={s} className="flex items-center gap-1.5">
              <span
                className={`inline-block h-2 w-2 rounded-full ${STATUS_DOT[s]}`}
              />
              <span className="capitalize">{s}</span>
            </div>
          ),
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="py-2 text-center text-xs font-medium text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((day, i) => {
              const dayPosts = day ? postsForDay(day) : [];
              const isToday = isCurrentMonth && day === todayDate;
              return (
                <div
                  key={i}
                  className={`min-h-[100px] border-b border-r p-1.5 ${
                    day ? "bg-background" : "bg-muted/30"
                  } ${i % 7 === 0 ? "border-l" : ""}`}
                >
                  {day && (
                    <>
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                          isToday
                            ? "bg-changemaker text-changemaker-foreground font-bold"
                            : "text-muted-foreground"
                        }`}
                      >
                        {day}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayPosts.map((post) => (
                          <PostCard key={post.id} post={post} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
